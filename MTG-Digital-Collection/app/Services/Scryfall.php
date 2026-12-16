<?php

namespace App\Services;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class Scryfall
{
    private static float $lastRequestAt = 0;

    public function autocomplete(string $query): array
    {
        $query = trim($query);

        if (mb_strlen($query) < 2) {
            return [];
        }

        return Cache::remember(
            'scryfall:autocomplete:' . md5(mb_strtolower($query)),
            now()->addDay(),
            fn() => $this->get('/cards/autocomplete', ['q' => $query])?->json('data') ?? []
        );
    }

    public function search(string $query, int $page = 1, array $options = []): array
    {
        $params = array_merge([
            'q'      => $query,
            'page'   => $page,
            'unique' => 'cards',
            'order'  => 'name',
        ], $options);

        return Cache::remember(
            'scryfall:search:' . md5(json_encode($params)),
            now()->addHours(6),
            function () use ($params) {
                $response = $this->get('/cards/search', $params);

                if ($response === null) {
                    return ['data' => [], 'has_more' => false, 'total_cards' => 0];
                }

                return [
                    'data'        => $response->json('data', []),
                    'has_more'    => $response->json('has_more', false),
                    'total_cards' => $response->json('total_cards', 0),
                ];
            }
        );
    }

    public function printings(string $oracleId): array
    {
        $cards = [];
        $page  = 1;

        do {
            $result = $this->search("oracleid:{$oracleId}", $page, [
                'unique' => 'prints',
                'order'  => 'released',
                'dir'    => 'desc',
            ]);

            $cards = array_merge($cards, $result['data']);
            $page++;
        } while ($result['has_more'] && $page <= 5);

        return $cards;
    }

    public function card(string $id): ?array
    {
        return Cache::remember(
            "scryfall:card:{$id}",
            now()->addDay(),
            fn() => $this->get("/cards/{$id}")?->json()
        );
    }

    public function collection(array $ids): array
    {
        $cards = [];

        foreach (array_chunk(array_values(array_unique($ids)), 75) as $chunk) {
            $this->throttle();

            $response = $this->http()
                ->post('/cards/collection', [
                    'identifiers' => array_map(fn($id) => ['id' => $id], $chunk),
                ])
                ->throw();

            $cards = array_merge($cards, $response->json('data', []));
        }

        return $cards;
    }

    private function get(string $path, array $query = []): ?Response
    {
        $this->throttle();

        $response = $this->http()->get($path, $query);

        if ($response->status() === 404) {
            return null;
        }

        return $response->throw();
    }

    private function http(): PendingRequest
    {
        return Http::baseUrl(config('services.scryfall.base_url'))
            ->withHeaders(['User-Agent' => config('services.scryfall.user_agent')])
            ->acceptJson()
            ->timeout(15)
            ->retry(2, 1000, function (\Throwable $e) {
                return $e instanceof RequestException
                    && ($e->response->status() === 429 || $e->response->serverError());
            }, throw: false);
    }

    private function throttle(): void
    {
        $wait = 0.1 - (microtime(true) - self::$lastRequestAt);

        if ($wait > 0) {
            usleep((int) ($wait * 1_000_000));
        }

        self::$lastRequestAt = microtime(true);
    }
}

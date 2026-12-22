<?php

namespace App\Services;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class Scryfall
{
    public const PER_PAGE = 36;

    private const API_PAGE_SIZE = 175;

    private static float $lastRequestAt = 0;

    public function autocomplete(string $query): array
    {
        $query = trim($query);

        if (mb_strlen($query) < 2) {
            return [];
        }

        return Cache::remember(
            'scryfall:autocomplete:paper:' . md5(mb_strtolower($query)),
            now()->addDay(),
            fn() => $this->onlyPaper($this->get('/cards/autocomplete', ['q' => $query])?->json('data') ?? [])
        );
    }

    /** Drops the names of cards that exist only in digital form. */
    private function onlyPaper(array $names): array
    {
        $names = array_slice($names, 0, 10);

        if ($names === []) {
            return [];
        }

        $exact = array_map(fn(string $name) => '!"' . str_replace('"', '', $name) . '"', $names);
        $paper = $this->search('(' . implode(' or ', $exact) . ') game:paper')['data'];

        return array_values(array_intersect($names, array_column($paper, 'name')));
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

    public function searchPage(string $query, int $page, array $options = []): array
    {
        $offset  = ($page - 1) * self::PER_PAGE;
        $apiPage = intdiv($offset, self::API_PAGE_SIZE) + 1;
        $skip    = $offset % self::API_PAGE_SIZE;

        $result = $this->search($query, $apiPage, $options);
        $cards  = array_slice($result['data'], $skip, self::PER_PAGE);

        $missing = self::PER_PAGE - count($cards);

        if ($missing > 0 && $result['has_more']) {
            $next  = $this->search($query, $apiPage + 1, $options);
            $cards = array_merge($cards, array_slice($next['data'], 0, $missing));
        }

        return [
            'data'        => $cards,
            'has_more'    => $offset + self::PER_PAGE < $result['total_cards'],
            'total_cards' => $result['total_cards'],
        ];
    }

    public function searchByName(string $query, int $page, string $filters = '', array $options = []): array
    {
        $name = $this->nameFilter($query);

        // No name has words starting like this: use Scryfall's looser match
        if ($name !== $query && $this->search($name)['total_cards'] === 0) {
            $name = $query;
        }

        // Physical collection: leave out cards that exist only on Arena or MTGO
        $filters = trim("{$filters} game:paper");

        return $this->searchPage($name !== '' ? "({$name}) {$filters}" : $filters, $page, $options);
    }

    private function nameFilter(string $query): string
    {
        // Scryfall syntax (o:flying, t:dragon, !"Name"...): leave it untouched
        if (preg_match('/[:=<>"!()]/', $query)) {
            return $query;
        }

        $words = preg_split("/[^\p{L}\p{N}']+/u", $query, -1, PREG_SPLIT_NO_EMPTY) ?: [];

        if ($words === []) {
            return $query;
        }

        $filters = array_map(fn(string $word) => "name:/\\b{$word}/", $words);

        return implode(' ', $filters) . ' -is:extra';
    }

    public function printings(string $oracleId): array
    {
        $cards = [];
        $page  = 1;

        do {
            $result = $this->search("oracleid:{$oracleId} game:paper", $page, [
                'unique' => 'prints',
                'order'  => 'released',
                'dir'    => 'desc',
            ]);

            $cards = array_merge($cards, $result['data']);
            $page++;
        } while ($result['has_more'] && $page <= 10);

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

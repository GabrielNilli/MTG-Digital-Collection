<?php

namespace App\Services;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Closure;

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

    /** Italian names whose words start like the query, each with the English name of its card. */
    public function autocompleteItalian(string $query): array
    {
        $query = trim($query);

        // Too short, or Scryfall syntax: no names to suggest
        if (mb_strlen($query) < 2 || preg_match('/[:=<>"!()]/', $query)) {
            return [];
        }

        return Cache::remember(
            'scryfall:autocomplete:it:' . md5(mb_strtolower($query)),
            now()->addDay(),
            function () use ($query) {
                try {
                    $cards = $this->search($this->nameFilter($query) . ' lang:it game:paper')['data'];
                } catch (RequestException) {
                    return [];
                }

                $start = mb_strtolower($query);
                $words = preg_split("/[^\p{L}\p{N}']+/u", $start, -1, PREG_SPLIT_NO_EMPTY) ?: [];

                // Scryfall also matches the English names: keep the Italian ones that really match
                $matches = fn(string $name) => collect($words)
                    ->every(fn(string $word) => preg_match('/\b' . preg_quote($word, '/') . '/iu', $name));

                return collect($cards)
                    ->map(fn(array $card) => [
                        'name'    => $card['printed_name'] ?? $card['card_faces'][0]['printed_name'] ?? null,
                        'english' => $card['name'],
                    ])
                    ->filter(fn(array $suggestion) => $suggestion['name'] !== null && $matches($suggestion['name']))
                    ->unique('name')
                    // Names that start with the query come first, the shorter ones before the others
                    ->sortBy(fn(array $suggestion) => sprintf(
                        '%d%03d%s',
                        str_starts_with(mb_strtolower($suggestion['name']), $start) ? 0 : 1,
                        mb_strlen($suggestion['name']),
                        $suggestion['name']
                    ))
                    ->take(10)
                    ->values()
                    ->all();
            }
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

    public function searchPage(string $query, int $page, array $options = [], ?Closure $keep = null): array
    {
        if ($keep) {
            return $this->searchPageKeeping($query, $page, $options, $keep);
        }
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

    public function searchByName(string $query, int $page, string $filters = '', array $options = [], ?Closure $keep = null): array
    {
        // Physical collection: leave out cards that exist only on Arena or MTGO
        $filters = trim("{$filters} game:paper");

        $result = $this->searchNames($query, $page, $filters, $options, '', $keep);

        // No English name matches: look for the Italian names, then show the English cards
        if ($result['total_cards'] === 0 && $query !== '' && ! str_contains($query, 'lang:')) {
            $result = $this->searchNames($query, $page, $filters, $options, 'lang:it', $keep);
            $result['data'] = $this->englishPrintings($result['data']);
        }

        return $result;
    }

    private function searchNames(string $query, int $page, string $filters, array $options, string $language = '', ?Closure $keep = null): array
    {
        $name = $this->nameFilter($query);

        // No name has words starting like this: use Scryfall's looser match
        if ($name !== $query && $this->search(trim("{$name} {$language}"))['total_cards'] === 0) {
            $name = $query;
        }

        $filters = trim("{$filters} {$language}");

        return $this->searchPage($name !== '' ? "({$name}) {$filters}" : $filters, $page, $options, $keep);
    }

    /** A page of only the cards $keep accepts: the pages before it are read again, from the cache, to skip theirs. */
    private function searchPageKeeping(string $query, int $page, array $options, Closure $keep): array
    {
        $skip    = ($page - 1) * self::PER_PAGE;
        $cards   = [];
        $dropped = 0;
        $apiPage = 1;

        do {
            $result = $this->search($query, $apiPage++, $options);

            foreach ($result['data'] as $card) {
                if (! $keep($card)) {
                    $dropped++;
                } elseif ($skip > 0) {
                    $skip--;
                } elseif (count($cards) < self::PER_PAGE) {
                    $cards[] = $card;
                }
            }
        } while ($result['has_more'] && count($cards) < self::PER_PAGE && $apiPage <= 60);

        return [
            'data'        => $cards,
            'has_more'    => $result['has_more'],
            // All of Scryfall's results: the caller takes away the ones left out
            'total_cards' => $result['total_cards'],
            'dropped'     => $dropped,
            // Every page was read: $dropped counts all of the ones left out
            'complete'    => ! $result['has_more'],
        ];
    }

    /** The English printing of each card: the same set and number, or else any printing of that card. */
    private function englishPrintings(array $cards): array
    {
        if ($cards === []) {
            return [];
        }

        return Cache::remember(
            'scryfall:english:' . md5(implode(',', array_column($cards, 'id'))),
            now()->addDay(),
            function () use ($cards) {
                $key = fn(array $card) => "{$card['set']}|{$card['collector_number']}";

                $printings = collect($this->lookup(array_map(
                    fn(array $card) => ['set' => $card['set'], 'collector_number' => $card['collector_number']],
                    $cards
                )))->keyBy($key);

                $missing = array_filter($cards, fn(array $card) => ! $printings->has($key($card)) && isset($card['oracle_id']));

                $sameCard = collect($this->lookup(array_map(
                    fn(array $card) => ['oracle_id' => $card['oracle_id']],
                    array_values($missing)
                )))->keyBy('oracle_id');

                return array_values(array_filter(array_map(
                    fn(array $card) => $printings->get($key($card)) ?? $sameCard->get($card['oracle_id'] ?? ''),
                    $cards
                )));
            }
        );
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

    /** Artists and sets of the basic land artworks, newest sets first, for their own filters. */
    public function basicLands(bool $refresh = false): array
    {
        $key = 'scryfall:basic-lands';

        if (! $refresh && ($lands = Cache::get($key)) !== null) {
            return $lands;
        }

        $cards = [];
        $page  = 1;

        // About 2000 artworks: 12 pages, slow enough to be read by the scheduler once a week
        do {
            $response = $this->get('/cards/search', [
                'q'      => 't:basic game:paper',
                'unique' => 'art',
                'order'  => 'released',
                'dir'    => 'desc',
                'page'   => $page++,
            ]);

            $cards = array_merge($cards, $response?->json('data') ?? []);
        } while ($response?->json('has_more') && $page <= 20);

        $lands = [
            'artists' => collect($cards)
                ->pluck('artist')
                ->filter()
                ->unique()
                ->sort(SORT_NATURAL | SORT_FLAG_CASE)
                ->values()
                ->all(),
            'sets' => collect($cards)
                ->unique('set')
                ->map(fn(array $card) => ['code' => $card['set'], 'name' => $card['set_name']])
                ->values()
                ->all(),
        ];

        // An empty answer would hide the filters for days: keep the last good one
        if ($lands['artists'] !== []) {
            Cache::put($key, $lands, now()->addDays(8));
        }

        return $lands;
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
        return $this->lookup(array_map(fn($id) => ['id' => $id], array_values(array_unique($ids))));
    }

    /** Cards by Scryfall identifiers (id, set and collector_number, oracle_id...), 75 per request. */
    private function lookup(array $identifiers): array
    {
        $cards = [];

        foreach (array_chunk($identifiers, 75) as $chunk) {
            $this->throttle();

            $response = $this->http()
                ->post('/cards/collection', ['identifiers' => $chunk])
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

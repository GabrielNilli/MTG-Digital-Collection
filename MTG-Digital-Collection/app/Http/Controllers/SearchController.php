<?php

namespace App\Http\Controllers;

use App\Services\Scryfall;
use App\Support\CardSummary;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use App\Models\Set;
use App\Support\CardFilters;
use Illuminate\Http\RedirectResponse;

class SearchController extends Controller
{
    private const SORTS = [
        'number' => ['order' => 'set'],
        'name'   => [],
        'newest' => ['order' => 'released', 'dir' => 'desc'],
        'price'  => ['order' => 'eur', 'dir' => 'desc'],
        'mana'   => ['order' => 'cmc', 'dir' => 'asc'],
    ];

    private const SUGGESTIONS = 8;

    public function __construct(private Scryfall $scryfall) {}

    public function index(Request $request): Response|RedirectResponse
    {
        $query = $request->string('q')->trim()->toString();
        $page  = max(1, $request->integer('page', 1));

        $filters    = CardFilters::fromRequest($request);
        $filterTerm = CardFilters::toScryfall($filters);

        $sort = in_array($request->query('sort'), array_keys(self::SORTS), true)
            ? $request->query('sort')
            : 'number';

        $set = Set::searchable()
            ->whereRaw('lower(name) = ?', [mb_strtolower($query)])
            ->value('code');

        if ($set !== null && $set !== $filters['set'] && ! $request->boolean('exact')) {
            return to_route('search', ['set' => $set]);
        }

        // Basic lands are all the same card: show every artwork instead.
        // In a set, every printing: one card can have more numbers there (borderless, showcase...)
        $basic   = $filters['type'] === 'basic';
        $unique  = $basic ? 'art' : ($filters['set'] !== '' ? 'prints' : null);
        $options = self::SORTS[$sort] + ($unique ? ['unique' => $unique] : []);

        $result = ['data' => [], 'has_more' => false, 'total_cards' => 0];
        $error  = null;

        if ($query !== '' || $filterTerm !== '') {
            $term = $request->boolean('exact')
                ? '!"' . str_replace('"', '', $query) . '"'
                : $query;

            try {
                $result = $this->scryfall->searchByName($term, $page, $filterTerm, $options);
            } catch (RequestException $e) {
                if (! in_array($e->response->status(), [400, 422])) {
                    throw $e;
                }
                $error = $e->response->json('details', 'Invalid search');
            }
        }

        $cards = CardSummary::collection($result['data']);

        // The user's copies of these cards, in any printing
        $copies = $request->user()->collectionCards()
            ->where('is_owned', true)
            ->whereHas('card', fn($query) => $query->whereIn('oracle_id', array_filter(array_column($cards, 'oracle_id'))))
            ->with('card:id,oracle_id,set_code,collector_number')
            ->get();

        // In a set and among basic lands each printing counts on its own, elsewhere any printing does
        $byPrinting = $basic || $filters['set'] !== '';

        $owned = $copies
            ->groupBy($byPrinting ? 'card_id' : 'card.oracle_id')
            ->map(fn($items) => (int) $items->sum('quantity'));

        // In a set, for the printings the user lacks: where their reprints of that card are
        $ownedIn = $filters['set'] === '' || $basic ? [] : collect($cards)
            ->reject(fn(array $card) => $owned->has($card['id']))
            ->mapWithKeys(fn(array $card) => [
                $card['id'] => $copies
                    ->filter(fn($copy) => $copy->card->oracle_id === $card['oracle_id'])
                    ->map(fn($copy) => strtoupper($copy->card->set_code) . " #{$copy->card->collector_number}")
                    ->unique()
                    ->values()
                    ->all(),
            ])
            ->filter()
            ->all();

        return Inertia::render('search/index', [
            'query'   => $query,
            'page'    => $page,
            'cards'   => $cards,
            'owned'   => $owned,
            'ownedIn' => $ownedIn,
            'sort'    => $sort,
            'hasMore' => $result['has_more'],
            'total'   => $result['total_cards'],
            'lastPage' => (int) ceil($result['total_cards'] / Scryfall::PER_PAGE),
            'error'   => $error,
            'filters' => $filters,
            'sets'    => Set::searchable()
                ->orderByDesc('released_at')
                ->orderBy('name')
                ->get(['code', 'name']),
            'collections' => $request->user()->collections()
                ->orderBy('name')
                ->get(['id', 'name']),
            // The artists and sets of the basic lands, when they are the ones searched
            'basicLands' => $basic ? $this->scryfall->basicLands() : null,
            'binders' => $request->user()->binders()
                ->orderBy('name')
                ->get(['id', 'name']),
        ]);
    }

    public function autocomplete(Request $request): JsonResponse
    {
        $text = $request->string('q')->trim()->toString();

        if (mb_strlen($text) < 2) {
            return response()->json([]);
        }

        $sets = Set::matching($text)->limit(3)->get()
            ->map(fn(Set $set) => ['name' => $set->name, 'set' => $set->code]);

        $english = $this->scryfall->autocomplete($text);
        $italian = array_values(array_filter(
            $this->scryfall->autocompleteItalian($text),
            fn(array $suggestion) => ! in_array($suggestion['name'], $english, true)
        ));

        // Both languages fit: the Italian names take up to half of the room
        $room    = self::SUGGESTIONS - $sets->count();
        $italian = array_slice($italian, 0, max(intdiv($room, 2), $room - count($english)));
        $english = array_slice($english, 0, $room - count($italian));

        $cards = [
            ...array_map(fn(string $name) => ['name' => $name, 'set' => null], $english),
            ...array_map(fn(array $suggestion) => [...$suggestion, 'set' => null], $italian),
        ];

        return response()->json([...$sets, ...$cards]);
    }
}

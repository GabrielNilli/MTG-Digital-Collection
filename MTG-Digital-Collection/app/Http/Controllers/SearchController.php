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

        $result = ['data' => [], 'has_more' => false, 'total_cards' => 0];
        $error  = null;

        if ($query !== '' || $filterTerm !== '') {
            $term = $request->boolean('exact')
                ? '!"' . str_replace('"', '', $query) . '"'
                : $query;

            try {
                $result = $this->scryfall->searchByName($term, $page, $filterTerm, self::SORTS[$sort]);
            } catch (RequestException $e) {
                if (! in_array($e->response->status(), [400, 422])) {
                    throw $e;
                }
                $error = $e->response->json('details', 'Ricerca non valida');
            }
        }

        $cards = CardSummary::collection($result['data']);

        // How many copies of each card the user owns, in any version
        $owned = $request->user()->collectionCards()
            ->where('is_owned', true)
            ->whereHas('card', fn($query) => $query->whereIn('oracle_id', array_filter(array_column($cards, 'oracle_id'))))
            ->with('card:id,oracle_id')
            ->get()
            ->groupBy('card.oracle_id')
            ->map(fn($items) => (int) $items->sum('quantity'));

        return Inertia::render('search/index', [
            'query'   => $query,
            'page'    => $page,
            'cards'   => $cards,
            'owned'   => $owned,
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

        $cards = collect($this->scryfall->autocomplete($text))
            ->map(fn(string $name) => ['name' => $name, 'set' => null]);

        return response()->json([...$sets, ...$cards]);
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\Binder;
use App\Models\Collection;
use App\Models\CollectionCard;
use App\Support\CardSummary;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    private const RECENT = 4;

    private const VALUABLE = 4;

    private const PROGRESS = 4;

    public function index(Request $request): Response
    {
        $user = $request->user();

        // Every copy the user owns, with only the card fields the numbers need
        $owned = $user->collectionCards()
            ->where('is_owned', true)
            ->with('card:id,name,price_eur,price_eur_foil')
            ->get();

        // The most expensive copies, then everything their tiles show
        $valuable = $owned
            ->filter(fn(CollectionCard $item) => $item->unitPrice() !== null)
            ->sortByDesc(fn(CollectionCard $item) => $item->unitPrice())
            ->take(self::VALUABLE)
            ->values()
            ->load(['card', 'collection:id,name', 'binderSlots.binder:id,name']);

        // The last cards added, owned or missing
        $recent = $user->collectionCards()
            ->with(['card', 'collection:id,name', 'binderSlots.binder:id,name'])
            ->latest('collection_card.id')
            ->limit(self::RECENT)
            ->get();

        // Owned and missing copies of every collection
        $collections = $user->collections()
            ->withProgress()
            ->orderBy('name')
            ->get();

        $binders = $user->binders()
            ->withCount('slots')
            ->withMax('slots', 'page')
            ->orderBy('name')
            ->get();

        return Inertia::render('home/index', [
            'stats' => [
                'cards'   => (int) $owned->sum('quantity'),
                'unique'  => $owned->unique('card.name')->count(),
                'week'    => (int) $owned->where('created_at', '>=', now()->subWeek())->sum('quantity'),
                'value'   => round($owned->sum(
                    fn(CollectionCard $item) => $item->quantity * ($item->unitPrice() ?? 0)
                ), 2),
                'binders' => $binders->count(),
                // The page limit, or the last page with a card when there is none
                'pages'   => $binders->sum(fn(Binder $binder) => $binder->pages ?? (int) $binder->slots_max_page),
                'pockets' => $binders->sum('slots_count'),
            ],
            'recent'   => $recent->map(fn(CollectionCard $item) => $this->item($item)),
            'valuable' => $valuable->map(fn(CollectionCard $item) => $this->item($item)),

            // The collections closest to complete
            'progress' => $collections
                ->filter(fn(Collection $collection) => $collection->missing_copies > 0)
                ->map(fn(Collection $collection) => $this->progress($collection))
                ->sortByDesc('percent')
                ->take(self::PROGRESS)
                ->values(),

            // For the "add to collection" form of the card dialog
            'collections' => $collections->map(fn(Collection $collection) => $collection->only(['id', 'name'])),
            'binders'     => $binders->map(fn(Binder $binder) => $binder->only(['id', 'name'])),
        ]);
    }

    private function item(CollectionCard $item): array
    {
        // The first pocket with this card, if it is in a binder
        $slot = $item->binderSlots->first();

        return [
            'id'         => $item->id,
            'quantity'   => $item->quantity,
            'is_owned'   => $item->is_owned,
            'finish'     => $item->finish,
            'condition'  => $item->condition,
            'price'      => $item->unitPrice(),
            'collection' => $item->collection->only(['id', 'name']),
            'placement'  => $slot ? [
                'binder_id' => $slot->binder_id,
                'binder'    => $slot->binder->name,
                'page'      => $slot->page,
            ] : null,
            'card'       => CardSummary::fromModel($item->card),
        ];
    }

    private function progress(Collection $collection): array
    {
        $owned   = (int) $collection->owned_copies;
        $missing = (int) $collection->missing_copies;

        return [
            'id'      => $collection->id,
            'name'    => $collection->name,
            'owned'   => $owned,
            'missing' => $missing,
            'total'   => $owned + $missing,
            // Rounded down: 100% only when nothing is missing
            'percent' => (int) floor($owned / ($owned + $missing) * 100),
        ];
    }
}

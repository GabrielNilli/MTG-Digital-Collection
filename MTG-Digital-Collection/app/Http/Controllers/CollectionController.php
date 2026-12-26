<?php

namespace App\Http\Controllers;

use App\Models\Collection;
use App\Models\CollectionCard;
use App\Support\CardSummary;
use App\Support\CardText;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use App\Models\BinderCard;

class CollectionController extends Controller
{
    private const PER_PAGE = 36;

    // How the cards of a collection can be ordered: the first is the default
    private const SORTS = ['number', 'added', 'name', 'newest', 'price', 'mana'];

    private const MISSING = 8;

    public function index(Request $request): Response
    {
        $user = $request->user();

        $collections = $user->collections()
            ->withSum('items', 'quantity')
            ->withProgress()
            ->orderBy('name')
            ->get();

        // What the owned copies are worth, collection by collection
        $values = $user->collectionCards()
            ->where('is_owned', true)
            ->with('card:id,price_eur,price_eur_foil')
            ->get()
            ->groupBy('collection_id')
            ->map(fn($items) => round($items->sum(
                fn(CollectionCard $item) => $item->quantity * ($item->unitPrice() ?? 0)
            ), 2));

        // The missing cards worth the most come first: they are the ones to look for
        $missing = $user->collectionCards()
            ->where('is_owned', false)
            ->with('card:id,price_eur,price_eur_foil')
            ->get();

        $wanted = $missing
            ->sortByDesc(fn(CollectionCard $item) => $item->unitPrice() ?? -1)
            ->take(self::MISSING)
            ->values()
            ->load(['card', 'collection:id,name']);

        return Inertia::render('collections/index', [
            'collections' => $collections->map(
                fn(Collection $collection) => $this->overview($collection, $values[$collection->id] ?? 0)
            ),
            'missing' => $wanted->map(fn(CollectionCard $item) => [
                'id'         => $item->id,
                'quantity'   => $item->quantity,
                'finish'     => $item->finish,
                'price'      => $item->unitPrice(),
                'collection' => $item->collection->only(['id', 'name']),
                'card'       => CardSummary::fromModel($item->card),
            ]),
            'missingCount' => $missing->count(),

            // For the "add to collection" form of the card dialog
            'binders' => $user->binders()
                ->orderBy('name')
                ->get(['id', 'name']),
        ]);
    }

    public function show(Request $request, int $id): Response|RedirectResponse
    {
        // Only among the user's own collections: anything else is a 404
        $collection = $request->user()->collections()
            ->withSum('items', 'quantity')
            ->withProgress()
            ->findOrFail($id);

        // Only the owned or only the missing cards: anything else shows them all
        $filter = in_array($request->query('filter'), ['owned', 'missing'], true)
            ? $request->query('filter')
            : null;

        $sort = in_array($request->query('sort'), self::SORTS, true)
            ? $request->query('sort')
            : self::SORTS[0];

        // Only the cards of this collection that match the words
        $search = $request->string('q')->trim()->limit(CardText::MAX, '')->toString();

        // The card's own columns are needed to sort: only the copy's ones come back
        $items = $collection->items()
            ->select('collection_card.*')
            ->join('cards', 'cards.id', '=', 'collection_card.card_id')
            ->when($filter, fn($query) => $query->where('is_owned', $filter === 'owned'))
            ->when($search !== '', fn($query) => CardText::filter($query, $search))
            ->tap(fn($query) => $this->sortItems($query, $sort))
            ->with(['card', 'binderSlots.binder'])
            ->paginate(self::PER_PAGE);

        // The last card of the last page was removed: go back to a page that exists
        if ($items->currentPage() > $items->lastPage()) {
            return to_route('collections.show', [
                'id'     => $id,
                'page'   => $items->lastPage(),
                'filter' => $filter,
                'sort'   => $sort === self::SORTS[0] ? null : $sort,
                'q'      => $search === '' ? null : $search,
            ]);
        }

        // What the owned copies are worth: all of them, not only this page's
        $value = $collection->items()
            ->where('is_owned', true)
            ->with('card:id,price_eur,price_eur_foil')
            ->get()
            ->sum(fn(CollectionCard $item) => $item->quantity * ($item->unitPrice() ?? 0));

        return Inertia::render('collections/show', [
            'collection' => $this->overview($collection, round($value, 2)),
            'filter'     => $filter ?? 'all',
            'sort'       => $sort,
            'search'     => $search,
            'items'      => $items->getCollection()->map(fn(CollectionCard $item) => [
                'id'        => $item->id,
                'quantity'  => $item->quantity,
                'in_binders' => $item->binderSlots->count(),
                'placements' => $item->binderSlots
                    ->unique(fn(BinderCard $slot) => "{$slot->binder_id}-{$slot->page}")
                    ->map(fn(BinderCard $slot) => [
                        'binder_id' => $slot->binder_id,
                        'binder'    => $slot->binder->name,
                        'page'      => $slot->page,
                    ])
                    ->values(),
                'is_owned'  => $item->is_owned,
                'finish'    => $item->finish,
                'condition' => $item->condition,
                'language'  => $item->language,
                'price'     => $item->unitPrice(),
                'card'      => CardSummary::fromModel($item->card),
            ]),
            'page'     => $items->currentPage(),
            'lastPage' => $items->lastPage(),
            'collections' => $request->user()->collections()
                ->orderByRaw('id = ? desc', [$collection->id])
                ->orderBy('name')
                ->get(['id', 'name']),
            'binders' => $request->user()->binders()
                ->orderBy('name')
                ->get(['id', 'name']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name'  => $this->nameRules($request),
            'cover' => ['nullable', 'image', 'max:2048'],
        ]);

        $request->user()->collections()->create($this->storeCover($data));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Collection created.']);

        return back();
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $collection = $request->user()->collections()->findOrFail($id);

        $data = $request->validate([
            'name'        => $this->nameRules($request, $collection),
            'description' => ['nullable', 'string', 'max:1000'],
            'color'       => ['nullable', 'hex_color'],
            'icon'        => ['nullable', Rule::in(Collection::ICONS)],
            'cover'       => ['nullable', 'image', 'max:2048'],
        ]);

        // An unchecked checkbox is not sent at all: boolean() reads it as false
        $data['is_public'] = $request->boolean('is_public');

        if ($request->boolean('remove_cover')) {
            $data['cover_image'] = null;
        }

        // After remove_cover: a new photo wins over the checkbox
        $collection->update($this->storeCover($data));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Collection saved.']);

        return back();
    }

    public function destroy(Request $request, int $id): RedirectResponse
    {
        // Its cards are removed too, by the cascade in the database
        $request->user()->collections()->findOrFail($id)->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Collection deleted.']);

        return to_route('collections');
    }

    /** Required, and unique among the user's own collections. */
    private function nameRules(Request $request, ?Collection $current = null): array
    {
        return [
            'required',
            'string',
            'max:255',
            Rule::unique('collections')
                ->where('user_id', $request->user()->id)
                ->ignore($current),
        ];
    }

    /** Saves the uploaded photo, if there is one, and keeps its path as the cover. */
    private function storeCover(array $data): array
    {
        $photo = Arr::pull($data, 'cover');

        if ($photo instanceof UploadedFile) {
            $data['cover_image'] = $photo->store('covers', 'public');
        }

        return $data;
    }

    /** The summary, with the copies owned and missing and what the owned ones are worth. */
    private function overview(Collection $collection, float $value): array
    {
        return [
            ...$this->summary($collection),
            'owned'   => (int) $collection->owned_copies,
            'missing' => (int) $collection->missing_copies,
            // Different cards: what the completion is measured on
            'cards'       => (int) $collection->cards_count,
            'owned_cards' => (int) $collection->owned_cards_count,
            'percent'     => $collection->completion(),
            'value'   => $value,
        ];
    }

    private function summary(Collection $collection): array
    {
        return [
            ...$collection->only([
                'id',
                'name',
                'description',
                'color',
                'icon',
                'is_public',
            ]),
            'cover_image' => $collection->cover_url,
            'total'       => (int) $collection->items_sum_quantity,
        ];
    }


    /** Orders the copies like the search does; the last added first when two are equal. */
    private function sortItems($query, string $sort): void
    {
        // The price of the copy's own finish, as unitPrice() gives it
        $price = "case collection_card.finish when 'foil' then cards.price_eur_foil when 'nonfoil' then cards.price_eur end";

        match ($sort) {
            'number' => $query->orderBy('cards.set_code')
                ->orderByRaw('cast(cards.collector_number as integer)')
                ->orderBy('cards.collector_number'),
            'name'   => $query->orderBy('cards.name'),
            'newest' => $query->orderByDesc('cards.released_at'),
            // Cards without a price go last
            'price'  => $query->orderByRaw("({$price}) is null")->orderByRaw("{$price} desc"),
            'mana'   => $query->orderBy('cards.cmc'),
            default  => null,
        };

        $query->orderByDesc('collection_card.id');
    }
}

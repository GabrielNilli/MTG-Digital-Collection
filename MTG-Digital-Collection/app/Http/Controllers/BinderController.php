<?php

namespace App\Http\Controllers;

use App\Models\Binder;
use App\Models\BinderCard;
use App\Models\Card;
use App\Models\CollectionCard;
use App\Support\CardSummary;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class BinderController extends Controller
{
    private const MAX_CANDIDATES = 30;

    public function index(Request $request): Response
    {
        $binders = $request->user()->binders()
            ->withCount('slots')
            ->orderBy('name')
            ->get();

        return Inertia::render('binders/index', [
            'binders' => $binders->map(fn(Binder $binder) => $this->summary($binder)),
        ]);
    }

    public function show(Request $request, int $id): Response|RedirectResponse
    {
        // Only among the user's own binders: anything else is a 404
        $binder = $request->user()->binders()
            ->withCount('slots')
            ->findOrFail($id);

        $page     = $request->integer('page', 1);
        $lastPage = $binder->lastPage();

        if ($page < 1 || $page > $lastPage) {
            return to_route('binders.show', ['id' => $id, 'page' => min(max($page, 1), $lastPage)]);
        }

        // Like a real binder: page 1 alone on the right, then 2-3, 4-5...
        $left  = $page - $page % 2;
        $right = $left + 1;

        $slots = $binder->slots()
            ->whereIn('page', [$left, $right])
            ->with('collectionCard.card')
            ->get();

        return Inertia::render('binders/show', [
            'binder' => $this->summary($binder),
            'slots'  => $slots->map(fn(BinderCard $slot) => [
                'id'       => $slot->id,
                'item_id'  => $slot->collection_card_id,
                'page'     => $slot->page,
                'row'      => $slot->row,
                'column'   => $slot->column,
                'is_owned'  => $slot->collectionCard->is_owned,
                'finish'    => $slot->collectionCard->finish,
                'condition' => $slot->collectionCard->condition,
                'price'     => $slot->collectionCard->unitPrice(),
                'card'      => CardSummary::fromModel($slot->collectionCard->card),
            ]),
            'page'     => $page,
            'lastPage' => $lastPage,

            // For the "add to collection" form of the card dialog
            'collections' => $request->user()->collections()
                ->orderBy('name')
                ->get(['id', 'name']),
            // For the tabs, and for the card dialog
            'binders' => $request->user()->binders()
                ->orderBy('name')
                ->get(['id', 'name', 'color']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name'    => ['required', 'string', 'max:255'],
            'rows'    => ['required', 'integer', 'between:1,6'],
            'columns' => ['required', 'integer', 'between:1,6'],
            'pages'   => ['nullable', 'integer', 'between:1,500'],
        ]);

        $binder = $request->user()->binders()->create($data);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Binder created.']);

        return to_route('binders.show', $binder->id);
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $binder = $request->user()->binders()->findOrFail($id);

        // The binder can't get smaller than the cards already in it
        $lastRow    = (int) $binder->slots()->reorder()->max('row');
        $lastColumn = (int) $binder->slots()->reorder()->max('column');
        $lastPage   = (int) $binder->slots()->reorder()->max('page');

        $data = $request->validate([
            'name'        => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'color'       => ['nullable', 'hex_color'],
            'rows'        => ['required', 'integer', 'between:1,6', "min:{$lastRow}"],
            'columns'     => ['required', 'integer', 'between:1,6', "min:{$lastColumn}"],
            'pages'       => ['nullable', 'integer', 'between:1,500', "min:{$lastPage}"],
        ], [
            'rows.min'    => 'A card is in row :min: move it first.',
            'columns.min' => 'A card is in column :min: move it first.',
            'pages.min'   => 'A card is on page :min: move it first.',
        ]);

        $binder->update($data);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Binder saved.']);

        return back();
    }

    public function destroy(Request $request, int $id): RedirectResponse
    {
        // Its pockets are emptied by the cascade: the cards stay in their collections
        $request->user()->binders()->findOrFail($id)->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Binder deleted.']);

        return to_route('binders');
    }

    /** The user's cards that still have a copy outside the binders. */
    public function candidates(Request $request): JsonResponse
    {
        $name = $request->string('q')->trim()->toString();

        $items = CollectionCard::whereRelation('collection', 'user_id', $request->user()->id)
            ->has('binderSlots', '<', DB::raw('collection_card.quantity'))
            ->when($name !== '', fn($query) => $query->whereRelation('card', 'name', 'like', "%{$name}%"))
            ->with(['card', 'collection'])
            ->withCount('binderSlots')
            ->orderBy(Card::select('name')->whereColumn('cards.id', 'collection_card.card_id'))
            ->limit(self::MAX_CANDIDATES)
            ->get();

        return response()->json($items->map(fn(CollectionCard $item) => [
            'id'         => $item->id,
            'quantity'   => $item->quantity,
            'in_binders' => $item->binder_slots_count,
            'is_owned'   => $item->is_owned,
            'finish'     => $item->finish,
            'condition'  => $item->condition,
            'language'   => $item->language,
            'collection' => $item->collection->name,
            'card'       => CardSummary::fromModel($item->card),
        ]));
    }

    private function summary(Binder $binder): array
    {
        return [
            ...$binder->only(['id', 'name', 'description', 'rows', 'columns', 'pages', 'color']),
            'total' => $binder->slots_count,
        ];
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\BinderCard;
use App\Models\CollectionCard;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class BinderCardController extends Controller
{
    /** Puts one copy of a collection card into an empty pocket. */
    public function store(Request $request, int $id): RedirectResponse
    {
        $binder = $request->user()->binders()->findOrFail($id);

        $data = $request->validate([
            'collection_card_id' => ['required', 'integer'],
            'page'               => ['required', 'integer', 'min:1', 'max:' . $binder->lastPage()],
            'row'                => ['required', 'integer', 'min:1', "max:{$binder->rows}"],
            'column'             => ['required', 'integer', 'min:1', "max:{$binder->columns}"],
        ]);

        // Only among the user's own cards: anything else is a 404
        $item = CollectionCard::whereRelation('collection', 'user_id', $request->user()->id)
            ->withCount('binderSlots')
            ->findOrFail($data['collection_card_id']);

        if ($item->unplaced_quantity < 1) {
            throw ValidationException::withMessages([
                'collection_card_id' => 'Every copy of this card is already in a binder.',
            ]);
        }

        $pocket = [
            'page'   => $data['page'],
            'row'    => $data['row'],
            'column' => $data['column'],
        ];

        if ($binder->slots()->where($pocket)->exists()) {
            throw ValidationException::withMessages(['pocket' => 'This pocket is already full.']);
        }

        $binder->slots()->create([...$pocket, 'collection_card_id' => $item->id]);

        Inertia::flash('toast', ['type' => 'success', 'message' => "{$item->card->name} added to the binder."]);

        return back();
    }

    /** Takes a card out of its pocket: it stays in its collection. */
    /** Moves a card to another pocket of its binder: if that one is full, the two swap. */
    public function update(Request $request, int $id): RedirectResponse
    {
        $slot   = $this->findSlot($request, $id);
        $binder = $slot->binder;

        $data = $request->validate([
            'page'   => ['required', 'integer', 'min:1', 'max:' . $binder->lastPage()],
            'row'    => ['required', 'integer', 'min:1', "max:{$binder->rows}"],
            'column' => ['required', 'integer', 'min:1', "max:{$binder->columns}"],
        ]);

        DB::transaction(function () use ($slot, $binder, $data) {
            $other = $binder->slots()->where($data)->whereKeyNot($slot->id)->first();

            if ($other) {
                $from = $slot->only(['page', 'row', 'column']);

                // Page 0 doesn't exist: it frees the pocket for a moment
                $slot->update(['page' => 0]);
                $other->update($from);
            }

            $slot->update($data);
        });

        return back();
    }

    /** Takes a card out of its pocket: it stays in its collection. */
    public function destroy(Request $request, int $id): RedirectResponse
    {
        $this->findSlot($request, $id)->delete();

        return back();
    }

    /** Only among the user's own binders: anything else is a 404. */
    private function findSlot(Request $request, int $id): BinderCard
    {
        return BinderCard::whereRelation('binder', 'user_id', $request->user()->id)
            ->findOrFail($id);
    }
}

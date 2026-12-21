<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCollectionCardRequest;
use App\Models\Card;
use App\Models\CollectionCard;
use App\Services\Scryfall;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Illuminate\Http\Request;

class CollectionCardController extends Controller
{
    public function store(StoreCollectionCardRequest $request, Scryfall $scryfall): RedirectResponse
    {
        $data = $request->validated();
        $user = $request->user();

        $collection = ($data['collection_id'] ?? null)
            ? $user->collections()->findOrFail($data['collection_id'])
            : $user->collections()->firstOrCreate(['name' => 'Principale']);

        $card = Card::find($data['scryfall_id']);

        if (! $card) {
            $scryfallCard = $scryfall->card($data['scryfall_id']);

            if (! $scryfallCard) {
                throw ValidationException::withMessages([
                    'scryfall_id' => 'Carta non trovata su Scryfall.',
                ]);
            }

            $card = Card::fromScryfall($scryfallCard);
        }

        if ($card->finishes && ! in_array($data['finish'], $card->finishes, true)) {
            throw ValidationException::withMessages([
                'finish' => 'Questa stampa non esiste in versione ' . $data['finish'] . '.',
            ]);
        }

        $item = DB::transaction(function () use ($collection, $card, $data) {
            $item = CollectionCard::firstOrNew([
                'collection_id' => $collection->id,
                'card_id'       => $card->id,
                'language'      => $data['language'],
                'condition'     => $data['condition'],
                'finish'        => $data['finish'],
            ]);

            $item->quantity = ($item->exists ? $item->quantity : 0) + $data['quantity'];

            if (! empty($data['notes'])) {
                $item->notes = $data['notes'];
            }

            $item->save();

            return $item;
        });

        Inertia::flash('toast', [
            'type'    => 'success',
            'message' => "{$card->name} aggiunta: ora ne hai {$item->quantity}.",
        ]);

        return back();
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'quantity' => ['required', 'integer', 'min:1', 'max:999'],
        ]);

        $this->findItem($request, $id)->update($data);

        return back();
    }

    public function destroy(Request $request, int $id): RedirectResponse
    {
        $item = $this->findItem($request, $id);
        $item->delete();

        Inertia::flash('toast', [
            'type'    => 'success',
            'message' => "{$item->card->name} tolta dalla collezione.",
        ]);

        return back();
    }

    public function cover(Request $request, int $id): RedirectResponse
    {
        $item = $this->findItem($request, $id);

        $item->collection->update(['cover_image' => $item->card->image_art]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Copertina aggiornata.']);

        return back();
    }

    /** Only among the user's own cards: anything else is a 404. */
    private function findItem(Request $request, int $id): CollectionCard
    {
        return CollectionCard::whereRelation('collection', 'user_id', $request->user()->id)
            ->findOrFail($id);
    }
}

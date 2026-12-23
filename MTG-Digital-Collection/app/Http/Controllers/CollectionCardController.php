<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCollectionCardRequest;
use App\Models\Binder;
use App\Models\Card;
use App\Models\Collection;
use App\Models\CollectionCard;
use App\Services\Scryfall;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class CollectionCardController extends Controller
{
    public function store(StoreCollectionCardRequest $request, Scryfall $scryfall): RedirectResponse
    {
        $data = $request->validated();
        $user = $request->user();
        $collection = ($data['collection_id'] ?? null)
            ? $user->collections()->findOrFail($data['collection_id'])
            : $user->collections()->firstOrCreate(['name' => Collection::DEFAULT_NAME]);

        $card = $this->findCard($data['scryfall_id'], $scryfall);
        $binder = $this->findBinder($request, $data['binder_id'] ?? null);
        $pockets = $this->freePockets($binder, $data['quantity']);

        if ($card->finishes && ! in_array($data['finish'], $card->finishes, true)) {
            throw ValidationException::withMessages([
                'finish' => "This printing doesn't exist in {$data['finish']}.",
            ]);
        }

        $item = DB::transaction(function () use ($collection, $card, $data, $request, $binder, $pockets) {
            $item = CollectionCard::firstOrNew([
                'collection_id' => $collection->id,
                'card_id' => $card->id,
                'language' => $data['language'],
                'condition' => $data['condition'],
                'finish' => $data['finish'],
                'is_owned' => $request->boolean('is_owned'),
            ]);

            $item->quantity = ($item->exists ? $item->quantity : 0) + $data['quantity'];

            if (! empty($data['notes'])) {
                $item->notes = $data['notes'];
            }

            $item->save();

            foreach ($pockets as $pocket) {
                $item->binderSlots()->create([...$pocket, 'binder_id' => $binder->id]);
            }

            return $item;
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => ($item->is_owned
                ? "{$card->name} added: you now have {$item->quantity}."
                : "{$card->name} added to the missing cards: {$item->quantity}.")
                . ($binder ? " Placed in binder {$binder->name}." : ''),
        ]);

        return back();
    }

    /** Adds all the cards of the search cart to one collection. */
    public function bulk(Request $request, Scryfall $scryfall): RedirectResponse
    {
        $data = $request->validate([
            'collection_id' => ['nullable', 'integer'],
            'binder_id' => ['nullable', 'integer'],
            'language' => ['required', Rule::in(array_keys(CollectionCard::LANGUAGES))],
            'condition' => ['required', Rule::in(array_keys(CollectionCard::CONDITIONS))],
            'is_owned' => ['required', 'boolean'],
            'cards' => ['required', 'array', 'max:1000'],
            'cards.*.scryfall_id' => ['required', 'uuid', 'distinct'],
            'cards.*.finish' => ['required', Rule::in(CollectionCard::FINISHES)],
            'cards.*.quantity' => ['required', 'integer', 'min:1', 'max:999'],
        ], [
            'cards.max' => 'You can add up to 1000 different cards at a time.',
        ]);

        $user = $request->user();
        $collection = ($data['collection_id'] ?? null)
            ? $user->collections()->findOrFail($data['collection_id'])
            : null;
        $total = array_sum(array_column($data['cards'], 'quantity'));
        $binder = $this->findBinder($request, $data['binder_id'] ?? null);
        $pockets = $this->freePockets($binder, $total);
        $cards = $this->findCards(array_column($data['cards'], 'scryfall_id'), $scryfall);

        // Check everything first: either all the cards are added, or none
        foreach ($data['cards'] as $row) {
            $card = $cards->get($row['scryfall_id']);
            if (! $card) {
                throw ValidationException::withMessages([
                    'cards' => 'One of the cards was not found on Scryfall.',
                ]);
            }
            if ($card->finishes && ! in_array($row['finish'], $card->finishes, true)) {
                throw ValidationException::withMessages([
                    'cards' => "{$card->name} doesn't exist in {$row['finish']} finish.",
                ]);
            }
        }

        $collection ??= $user->collections()->firstOrCreate(['name' => Collection::DEFAULT_NAME]);

        DB::transaction(function () use ($collection, $data, $binder, $pockets) {
            foreach ($data['cards'] as $row) {
                $item = CollectionCard::firstOrNew([
                    'collection_id' => $collection->id,
                    'card_id' => $row['scryfall_id'],
                    'language' => $data['language'],
                    'condition' => $data['condition'],
                    'finish' => $row['finish'],
                    'is_owned' => $data['is_owned'],
                ]);
                $item->quantity = ($item->exists ? $item->quantity : 0) + $row['quantity'];
                $item->save();

                // The next free pockets, one for each copy of this card
                foreach (array_splice($pockets, 0, $row['quantity']) as $pocket) {
                    $item->binderSlots()->create([...$pocket, 'binder_id' => $binder->id]);
                }
            }
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $binder
                ? "{$total} cards added to {$collection->name} and placed in binder {$binder->name}."
                : "{$total} cards added to {$collection->name}.",
        ]);

        return back();
    }

    /** Changes one or more details of a copy: the collection page sends only the quantity. */
    public function update(Request $request, int $id, Scryfall $scryfall): RedirectResponse
    {
        $item = $this->findItem($request, $id);

        $data = $request->validate([
            // The copies in a binder can't go: take them out of the binder first
            'quantity'      => ['sometimes', 'required', 'integer', 'min:' . max(1, $item->binderSlots()->count()), 'max:999'],
            'scryfall_id'   => ['sometimes', 'required', 'uuid'],
            'collection_id' => ['sometimes', 'required', 'integer', Rule::exists('collections', 'id')->where('user_id', $request->user()->id)],
            'language'      => ['sometimes', 'required', Rule::in(array_keys(CollectionCard::LANGUAGES))],
            'condition'     => ['sometimes', 'required', Rule::in(array_keys(CollectionCard::CONDITIONS))],
            'finish'        => ['sometimes', 'required', Rule::in(CollectionCard::FINISHES)],
            'notes'         => ['sometimes', 'nullable', 'string', 'max:1000'],
            'is_owned'      => ['sometimes', 'boolean'],
        ]);

        $card = $item->card;

        // Another printing of the same card
        if (isset($data['scryfall_id'])) {
            $card = $this->findCard($data['scryfall_id'], $scryfall);

            if ($card->oracle_id !== $item->card->oracle_id) {
                throw ValidationException::withMessages([
                    'scryfall_id' => 'This is a different card.',
                ]);
            }

            $data['card_id'] = $card->id;
            unset($data['scryfall_id']);
        }

        // Not every printing exists in every finish
        $finish = $data['finish'] ?? $item->finish;

        if ($card->finishes && ! in_array($finish, $card->finishes, true)) {
            throw ValidationException::withMessages([
                'finish' => "{$card->set_name} #{$card->collector_number} has no {$finish} version.",
            ]);
        }

        $this->changeVariant($item, $data);

        return back();
    }

    public function destroy(Request $request, int $id): RedirectResponse
    {
        $item = $this->findItem($request, $id);
        $item->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "{$item->card->name} removed from the collection.",
        ]);

        return back();
    }

    public function cover(Request $request, int $id): RedirectResponse
    {
        $item = $this->findItem($request, $id);
        $item->collection->update(['cover_image' => $item->card->image_art]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Cover updated.',
        ]);

        return back();
    }

    /** Replaces the owned card with another printing of the same card. */
    public function version(Request $request, int $id, Scryfall $scryfall): RedirectResponse
    {
        $data = $request->validate(['scryfall_id' => ['required', 'uuid']]);
        $item = $this->findItem($request, $id);
        $card = $this->findCard($data['scryfall_id'], $scryfall);

        if ($card->oracle_id !== $item->card->oracle_id) {
            throw ValidationException::withMessages([
                'scryfall_id' => 'This is a different card.',
            ]);
        }

        // The new printing may not exist in the same finish
        $finishes = $card->finishes ?: [$item->finish];
        $finish = in_array($item->finish, $finishes, true) ? $item->finish : $finishes[0];

        $this->changeVariant($item, ['card_id' => $card->id, 'finish' => $finish]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Version updated: {$card->set_name} ({$finish}).",
        ]);

        return back();
    }

    /** Marks a card as owned, or as missing. */
    public function owned(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate(['is_owned' => ['required', 'boolean']]);
        $this->changeVariant($this->findItem($request, $id), $data);

        return back();
    }

    /** Changes a row, or merges it into the identical one if it already exists. */
    private function changeVariant(CollectionCard $item, array $changes): void
    {
        DB::transaction(function () use ($item, $changes) {
            $item->fill($changes);

            $same = CollectionCard::where($item->only([
                'collection_id',
                'card_id',
                'language',
                'condition',
                'finish',
                'is_owned',
            ]))->whereKeyNot($item->id)->first();

            if (! $same) {
                $item->save();
                return;
            }

            // Keep notes and binder slots of both rows
            $same->update([
                'quantity' => $same->quantity + $item->quantity,
                'notes' => implode("\n", array_filter([$same->notes, $item->notes])) ?: null,
            ]);

            $item->binderSlots()->update(['collection_card_id' => $same->id]);
            $item->delete();
        });
    }

    /** The binder chosen in the form, only among the user's own: null if none. */
    private function findBinder(Request $request, ?int $id): ?Binder
    {
        return $id ? $request->user()->binders()->findOrFail($id) : null;
    }

    /** One free pocket for each copy, checked before anything is saved. */
    private function freePockets(?Binder $binder, int $copies): array
    {
        if (! $binder) {
            return [];
        }

        $pockets = $binder->freePockets($copies);

        if (count($pockets) < $copies) {
            throw ValidationException::withMessages([
                'binder_id' => "{$binder->name} has only " . count($pockets) . ' free pockets.',
            ]);
        }

        return $pockets;
    }

    /** Only among the user's own cards: anything else is a 404. */
    private function findItem(Request $request, int $id): CollectionCard
    {
        return CollectionCard::whereRelation('collection', 'user_id', $request->user()->id)
            ->findOrFail($id);
    }

    /** From our database, or from Scryfall the first time. */
    private function findCard(string $id, Scryfall $scryfall): Card
    {
        if ($card = Card::find($id)) {
            return $card;
        }

        $data = $scryfall->card($id);

        if (! $data) {
            throw ValidationException::withMessages([
                'scryfall_id' => 'Card not found on Scryfall.',
            ]);
        }

        return Card::fromScryfall($data);
    }

    /** Many cards at once: the ones we don't have come from Scryfall together. */
    private function findCards(array $ids, Scryfall $scryfall): EloquentCollection
    {
        $missing = array_diff($ids, Card::whereKey($ids)->pluck('id')->all());

        if ($missing !== []) {
            foreach ($scryfall->collection($missing) as $data) {
                Card::fromScryfall($data);
            }
        }

        return Card::findMany($ids)->keyBy('id');
    }
}

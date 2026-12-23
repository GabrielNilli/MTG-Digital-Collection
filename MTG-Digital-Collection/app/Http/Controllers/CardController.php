<?php

namespace App\Http\Controllers;

use App\Models\BinderCard;
use App\Models\CollectionCard;
use App\Services\Scryfall;
use App\Support\CardSummary;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CardController extends Controller
{
    public function show(Request $request, string $id, Scryfall $scryfall): Response
    {
        $data = $scryfall->card($id);

        // Not on Scryfall, or only on Arena and MTGO
        abort_if(! $data || ($data['digital'] ?? false), 404);

        $card = CardSummary::collection([$data])[0];
        $user = $request->user();

        // Every copy of this card in the user's collections, in any version
        $copies = $card['oracle_id']
            ? $user->collectionCards()
            ->whereRelation('card', 'oracle_id', $card['oracle_id'])
            ->with([
                'card',
                'collection:id,name',
                'binderSlots' => fn($query) => $query->orderBy('binder_id')->orderBy('page')->orderBy('row')->orderBy('column'),
                'binderSlots.binder:id,name,columns',
            ])
            ->get()
            : collect();

        return Inertia::render('cards/show', [
            'card'    => $card,
            'details' => [
                'artist' => $data['artist'] ?? $data['card_faces'][0]['artist'] ?? null,
                // One face for most cards; double-faced, split and adventure cards have two
                'faces'  => array_map(fn(array $face) => $this->face($face), $data['card_faces'] ?? [$data]),
            ],
            'copies' => $copies->map(fn(CollectionCard $item) => [
                'id'         => $item->id,
                'quantity'   => $item->quantity,
                'is_owned'   => $item->is_owned,
                'finish'     => $item->finish,
                'condition'  => $item->condition,
                'language'   => $item->language,
                'notes'      => $item->notes,
                'price'      => $item->unitPrice(),
                'card'       => $item->card->only(['id', 'set_code', 'collector_number']),
                'collection' => $item->collection->only(['id', 'name']),
                'placements' => $item->binderSlots->map(fn(BinderCard $slot) => [
                    'binder_id' => $slot->binder_id,
                    'binder'    => $slot->binder->name,
                    'page'      => $slot->page,
                    'pocket'    => ($slot->row - 1) * $slot->binder->columns + $slot->column,
                ]),
            ]),

            // Scryfall can take a while: the page shows up first, the printings follow
            'printings' => Inertia::defer(
                fn() => $card['oracle_id']
                    ? CardSummary::collection($scryfall->printings($card['oracle_id']))
                    : [$card],
                rescue: true,
            ),

            // For the "add to collection" form
            'collections' => $user->collections()
                ->orderBy('name')
                ->get(['id', 'name']),
            'binders' => $user->binders()
                ->orderBy('name')
                ->get(['id', 'name']),
            'binderId' => $user->binders()->whereKey($request->integer('binder'))->value('id'),
        ]);
    }

    /** The text of one face, as printed on the card. */
    private function face(array $face): array
    {
        return [
            'name'        => $face['name'],
            // Lands have an empty mana cost
            'mana_cost'   => ($face['mana_cost'] ?? '') ?: null,
            'type_line'   => $face['type_line'] ?? null,
            'oracle_text' => $face['oracle_text'] ?? null,
            'flavor_text' => $face['flavor_text'] ?? null,
            'stats'       => match (true) {
                isset($face['power'])   => "{$face['power']}/{$face['toughness']}",
                isset($face['loyalty']) => "Loyalty {$face['loyalty']}",
                isset($face['defense']) => "Defense {$face['defense']}",
                default                 => null,
            },
        ];
    }
}

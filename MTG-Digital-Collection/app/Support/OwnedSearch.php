<?php

namespace App\Support;

use App\Models\Card;
use App\Models\User;
use Closure;
use Illuminate\Support\Collection;

/** The search among the user's own cards: Scryfall can't know which ones they are. */
final class OwnedSearch
{
    /** The printings the user owns that match: null when the query needs Scryfall's syntax. */
    public static function matching(User $user, string $query, array $filters): ?Collection
    {
        $name = self::nameMatcher($query);

        if ($name === null) {
            return null;
        }

        $owned = $user->collectionCards()->where('is_owned', true)->pluck('card_id');

        return Card::whereIn('id', $owned)
            ->get()
            ->filter(fn(Card $card) => $name($card) && self::passes($card, $filters))
            ->values();
    }

    /** In the same orders as the search on Scryfall. */
    public static function sort(Collection $cards, string $sort): Collection
    {
        return match ($sort) {
            'name'   => $cards->sortBy('name', SORT_NATURAL | SORT_FLAG_CASE),
            'newest' => $cards->sortByDesc(fn(Card $card) => $card->released_at?->toDateString()),
            'price'  => $cards->sortByDesc(fn(Card $card) => (float) $card->price_eur),
            'mana'   => $cards->sortBy(fn(Card $card) => (float) $card->cmc),
            default  => $cards->sort(fn(Card $a, Card $b) => strcmp($a->set_code ?? '', $b->set_code ?? '')
                ?: strnatcmp($a->collector_number ?? '', $b->collector_number ?? '')),
        };
    }

    /** Words that start the words of the name, or !"Exact name" as the suggestions send it. */
    private static function nameMatcher(string $query): ?Closure
    {
        $query = trim($query);

        if ($query === '') {
            return fn() => true;
        }

        if (preg_match('/^!"([^"]+)"$/', $query, $match)) {
            $exact = mb_strtolower($match[1]);

            return fn(Card $card) => in_array($exact, array_map('mb_strtolower', self::names($card)), true);
        }

        // Any other Scryfall syntax: only Scryfall understands it
        if (preg_match('/[:=<>"!()]/', $query)) {
            return null;
        }

        $words = preg_split("/[^\p{L}\p{N}']+/u", $query, -1, PREG_SPLIT_NO_EMPTY) ?: [];

        return fn(Card $card) => collect($words)
            ->every(fn(string $word) => preg_match('/\b' . preg_quote($word, '/') . '/iu', $card->name));
    }

    /** The name of the card and of each of its faces. */
    private static function names(Card $card): array
    {
        return [$card->name, ...array_column($card->card_faces ?? [], 'name')];
    }

    private static function passes(Card $card, array $filters): bool
    {
        ['set' => $set, 'colors' => $colors, 'cost' => $cost, 'rarity' => $rarity, 'type' => $type, 'format' => $format, 'artist' => $artist] = $filters;

        return ($set === '' || $card->set_code === $set)
            && self::colorsMatch($card, $colors)
            && ($cost === '' || ($cost === '7' ? $card->cmc >= 7 : (float) $card->cmc === (float) $cost))
            && ($rarity === '' || $card->rarity === $rarity)
            && ($type === '' || stripos($card->type_line ?? '', $type) !== false)
            && ($format === '' || ($card->legalities[$format] ?? null) === 'legal')
            && ($artist === '' || stripos($card->artist ?? '', $artist) !== false);
    }

    /** As on Scryfall: "C" is colorless, else at least one color and none outside the chosen ones. */
    private static function colorsMatch(Card $card, string $chosen): bool
    {
        if ($chosen === '') {
            return true;
        }

        // Double-faced cards keep their colors on the faces
        $colors = $card->colors ?? collect($card->card_faces ?? [])->pluck('colors')->flatten()->unique()->all();

        if ($chosen === 'C') {
            return $colors === [];
        }

        return $colors !== [] && array_diff($colors, str_split($chosen)) === [];
    }
}

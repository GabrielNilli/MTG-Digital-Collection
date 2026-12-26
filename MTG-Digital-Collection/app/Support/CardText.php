<?php

namespace App\Support;

use Illuminate\Contracts\Database\Query\Builder;

// =================================
//  CLASS
// =================================
final class CardText
{
    /** The longest search kept: anything after it is ignored. */
    public const MAX = 100;

    /**
     * Keeps the cards where every word is part of the name, the set code or the collector number.
     * The query must have the cards table, joined or as its own.
     */
    public static function filter(Builder $query, string $text): void
    {
        foreach (preg_split('/\s+/', trim($text), -1, PREG_SPLIT_NO_EMPTY) as $word) {
            $query->where(fn(Builder $card) => $card
                ->where('cards.name', 'like', "%{$word}%")
                ->orWhere('cards.set_code', mb_strtolower($word))
                ->orWhere('cards.collector_number', $word));
        }
    }
}

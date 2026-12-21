<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Builder;

class Set extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'released_at'  => 'date',
            'card_count'   => 'integer',
            'digital'      => 'boolean',
            'nonfoil_only' => 'boolean',
            'foil_only'    => 'boolean',
        ];
    }

    /**
     * Sets shown in the search: no tokens, art cards or minigames.
     *
     * @return Builder<self>
     */
    public static function searchable(): Builder
    {
        return self::query()->whereNotIn('set_type', ['token', 'memorabilia', 'minigame']);
    }

    /**
     * Sets with this code, or with a word of the name starting like this.
     *
     * @return Builder<self>
     */
    public static function matching(string $text): Builder
    {
        $text = mb_strtolower(str_replace(['%', '_'], '', $text));

        return self::searchable()
            ->where(fn(Builder $q) => $q
                ->where('code', $text)
                ->orWhereLike('name', "{$text}%")
                ->orWhereLike('name', "% {$text}%"))
            ->orderByRaw('code = ? desc', [$text])
            ->orderByRaw('length(name)')
            ->orderByDesc('released_at');
    }

    public function cards(): HasMany
    {
        return $this->hasMany(Card::class, 'set_id');
    }
}

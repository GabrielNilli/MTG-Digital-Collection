<?php

namespace App\Models;

use App\Models\CollectionCard;
use App\Models\Set;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Card extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'multiverse_ids' => 'array',
            'image_uris'     => 'array',
            'card_faces'     => 'array',
            'colors'         => 'array',
            'color_identity' => 'array',
            'legalities'     => 'array',
            'finishes'       => 'array',
            'artist_ids'     => 'array',
            'frame_effects'  => 'array',
            'prices'         => 'array',

            'released_at'    => 'date',
            'cmc'            => 'decimal:1',
            'price_eur'      => 'decimal:2',
            'price_eur_foil' => 'decimal:2',

            'reserved'       => 'boolean',
            'game_changer'   => 'boolean',
            'foil'           => 'boolean',
            'nonfoil'        => 'boolean',
            'oversized'      => 'boolean',
            'promo'          => 'boolean',
            'reprint'        => 'boolean',
            'variation'      => 'boolean',
            'digital'        => 'boolean',
        ];
    }

    // --------------  RELATIONS  --------------
    public function set(): BelongsTo
    {
        return $this->belongsTo(Set::class, 'set_id');
    }

    public function printings(): HasMany
    {
        return $this->hasMany(Card::class, 'oracle_id', 'oracle_id');
    }

    public function collectionCards(): HasMany
    {
        return $this->hasMany(CollectionCard::class);
    }

    // --------------  ACCESSOR  --------------
    protected function imageNormal(): Attribute
    {
        return Attribute::get(fn() => $this->image('normal'));
    }

    protected function imageSmall(): Attribute
    {
        return Attribute::get(fn() => $this->image('small'));
    }

    private function image(string $size): ?string
    {
        return $this->image_uris[$size]
            ?? $this->card_faces[0]['image_uris'][$size]
            ?? null;
    }
}

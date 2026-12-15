<?php

namespace App\Models;

use App\Models\BinderCard;
use App\Models\Card;
use App\Models\Collection;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CollectionCard extends Model
{
    protected $table = 'collection_card';

    protected $fillable = [
        'collection_id',
        'card_id',
        'language',
        'condition',
        'finish',
        'quantity',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
        ];
    }

    public function collection(): BelongsTo
    {
        return $this->belongsTo(Collection::class);
    }

    public function card(): BelongsTo
    {
        return $this->belongsTo(Card::class);
    }

    public function binderSlots(): HasMany
    {
        return $this->hasMany(BinderCard::class);
    }

    protected function unplacedQuantity(): Attribute
    {
        return Attribute::get(fn() => max(
            0,
            $this->quantity - ($this->binder_slots_count ?? $this->binderSlots()->count())
        ));
    }
}

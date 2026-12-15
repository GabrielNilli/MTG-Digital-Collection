<?php

namespace App\Models;

use App\Models\Binder;
use App\Models\Card;
use App\Models\CollectionCard;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOneThrough;

class BinderCard extends Model
{
    protected $table = 'binder_card';

    protected $fillable = [
        'binder_id',
        'collection_card_id',
        'page',
        'row',
        'column',
    ];

    protected function casts(): array
    {
        return [
            'page'   => 'integer',
            'row'    => 'integer',
            'column' => 'integer',
        ];
    }

    public function binder(): BelongsTo
    {
        return $this->belongsTo(Binder::class);
    }

    public function collectionCard(): BelongsTo
    {
        return $this->belongsTo(CollectionCard::class);
    }

    public function card(): HasOneThrough
    {
        return $this->hasOneThrough(
            Card::class,
            CollectionCard::class,
            'id',
            'id',
            'collection_card_id',
            'card_id'
        );
    }
}

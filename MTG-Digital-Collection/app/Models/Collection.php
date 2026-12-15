<?php

namespace App\Models;

use App\Models\Card;
use App\Models\CollectionCard;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Collection extends Model
{
    protected $fillable = [
        'name',
        'description',
        'color',
        'icon',
        'cover_image',
        'is_public',
    ];

    protected function casts(): array
    {
        return [
            'is_public' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(CollectionCard::class);
    }

    public function cards(): BelongsToMany
    {
        return $this->belongsToMany(Card::class, 'collection_card')
            ->withPivot(['id', 'language', 'condition', 'finish', 'quantity', 'notes'])
            ->withTimestamps();
    }
}

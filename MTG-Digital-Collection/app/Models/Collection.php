<?php

namespace App\Models;

use App\Models\Card;
use App\Models\CollectionCard;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Support\Facades\Storage;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class Collection extends Model
{
    public const DEFAULT_NAME = 'Main';

    public const ICONS = [
        'box',
        'star',
        'heart',
        'flame',
        'crown',
        'shield',
        'swords',
        'skull',
        'gem',
        'leaf',
    ];

    protected $fillable = [
        'name',
        'description',
        'color',
        'icon',
        'cover_image',
        'is_public',
    ];

    /** Uploaded photos are deleted when nothing uses them any more. */
    protected static function booted(): void
    {
        static::updated(function (Collection $collection) {
            if ($collection->wasChanged('cover_image')) {
                static::deletePhoto($collection->getOriginal('cover_image'));
            }
        });

        static::deleted(fn(Collection $collection) => static::deletePhoto($collection->cover_image));
    }

    /** A card illustration is a link to Scryfall: only our own files are deleted. */
    private static function deletePhoto(?string $cover): void
    {
        if ($cover !== null && ! str_starts_with($cover, 'http')) {
            Storage::disk('public')->delete($cover);
        }
    }

    /** The address to show: a Scryfall link as it is, or our uploaded photo. */
    protected function coverUrl(): Attribute
    {
        return Attribute::get(fn() => match (true) {
            $this->cover_image === null                 => null,
            str_starts_with($this->cover_image, 'http') => $this->cover_image,
            default                                     => asset("storage/{$this->cover_image}"),
        });
    }

    protected function casts(): array
    {
        return [
            'is_public' => 'boolean',
        ];
    }

    /**
     * Adds owned_copies and missing_copies: how many copies are owned and how many are still missing.
     * Adds cards_count and owned_cards_count too: how many different cards there are and how many of them are owned.
     */
    #[Scope]
    protected function withProgress(Builder $query): void
    {
        $query
            ->withSum(['items as owned_copies' => fn($items) => $items->where('is_owned', true)], 'quantity')
            ->withSum(['items as missing_copies' => fn($items) => $items->where('is_owned', false)], 'quantity')
            ->withCount([
                'items as cards_count' => fn($items) => $items->select(DB::raw('count(distinct card_id)')),
                'items as owned_cards_count' => fn($items) => $items
                    ->where('is_owned', true)
                    ->select(DB::raw('count(distinct card_id)')),
            ]);
    }

    /** How complete the collection is, by different cards: rounded down, 100 only when none is missing. Needs withProgress. */
    public function completion(): int
    {
        $cards = (int) $this->cards_count;

        return $cards > 0 ? intdiv((int) $this->owned_cards_count * 100, $cards) : 0;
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

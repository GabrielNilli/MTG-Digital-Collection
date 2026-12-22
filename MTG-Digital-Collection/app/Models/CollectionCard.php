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

    public const LANGUAGES = [
        'en'  => 'Inglese',
        'it'  => 'Italiano',
        'fr'  => 'Francese',
        'de'  => 'Tedesco',
        'es'  => 'Spagnolo',
        'pt'  => 'Portoghese',
        'ja'  => 'Giapponese',
        'ko'  => 'Coreano',
        'ru'  => 'Russo',
        'zhs' => 'Cinese semplificato',
        'zht' => 'Cinese tradizionale',
        'ph'  => 'Phyrexiano',
    ];

    public const CONDITIONS = [
        'MT' => 'Mint',
        'NM' => 'Near Mint',
        'EX' => 'Excellent',
        'GD' => 'Good',
        'LP' => 'Light Played',
        'PL' => 'Played',
        'PO' => 'Poor',
    ];

    public const FINISHES = ['nonfoil', 'foil', 'etched'];

    protected $fillable = [
        'collection_id',
        'card_id',
        'language',
        'condition',
        'finish',
        'quantity',
        'notes',
        'is_owned'
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'is_owned' => 'boolean',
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

    /** The price of one copy for its finish, as the collection page shows it. */
    public function unitPrice(): ?float
    {
        $price = match ($this->finish) {
            'nonfoil' => $this->card->price_eur,
            'foil'    => $this->card->price_eur_foil,
            default   => null,
        };

        return $price === null ? null : (float) $price;
    }

    protected function unplacedQuantity(): Attribute
    {
        return Attribute::get(fn() => max(
            0,
            $this->quantity - ($this->binder_slots_count ?? $this->binderSlots()->count())
        ));
    }
}

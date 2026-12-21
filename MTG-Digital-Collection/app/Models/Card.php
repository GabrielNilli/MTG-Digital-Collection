<?php

namespace App\Models;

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

    protected function imageNormal(): Attribute
    {
        return Attribute::get(fn() => $this->image('normal'));
    }

    protected function imageSmall(): Attribute
    {
        return Attribute::get(fn() => $this->image('small'));
    }

    protected function imageArt(): Attribute
    {
        return Attribute::get(fn() => $this->image('art_crop'));
    }

    private function image(string $size): ?string
    {
        return $this->image_uris[$size]
            ?? $this->card_faces[0]['image_uris'][$size]
            ?? null;
    }

    public static function fromScryfall(array $data): self
    {
        return static::updateOrCreate(
            ['id' => $data['id']],
            static::scryfallAttributes($data)
        );
    }

    public static function upsertFromScryfall(array $cards): int
    {
        $rows = array_map(function (array $data) {
            $row = ['id' => $data['id']] + static::scryfallAttributes($data);

            return array_map(
                fn($value) => is_array($value) ? json_encode($value) : $value,
                $row
            );
        }, $cards);

        if ($rows === []) {
            return 0;
        }

        $updateColumns = array_diff(array_keys($rows[0]), ['id']);
        $written = 0;

        foreach (array_chunk($rows, 50) as $chunk) {
            $written += static::upsert($chunk, ['id'], $updateColumns);
        }

        return $written;
    }

    public static function scryfallAttributes(array $data): array
    {
        $faces = $data['card_faces'] ?? [];
        $first = $faces[0] ?? [];

        $fromFaces = fn(string $key, string $glue) => $faces
            ? (implode($glue, array_filter(array_column($faces, $key))) ?: null)
            : null;

        return [
            'oracle_id'      => $data['oracle_id'] ?? $first['oracle_id'] ?? null,
            'multiverse_ids' => $data['multiverse_ids'] ?? null,
            'mtgo_id'        => $data['mtgo_id'] ?? null,
            'arena_id'       => $data['arena_id'] ?? null,
            'tcgplayer_id'   => $data['tcgplayer_id'] ?? null,
            'cardmarket_id'  => $data['cardmarket_id'] ?? null,

            'name'           => $data['name'],
            'lang'           => $data['lang'] ?? 'en',
            'released_at'    => $data['released_at'] ?? null,

            'mana_cost'      => $data['mana_cost'] ?? $fromFaces('mana_cost', ' // '),
            'cmc'            => $data['cmc'] ?? null,
            'type_line'      => $data['type_line'] ?? $fromFaces('type_line', ' // '),
            'oracle_text'    => $data['oracle_text'] ?? $fromFaces('oracle_text', "\n—\n"),
            'power'          => $data['power'] ?? $first['power'] ?? null,
            'toughness'      => $data['toughness'] ?? $first['toughness'] ?? null,

            'image_uris'     => $data['image_uris'] ?? null,
            'card_faces'     => $faces ?: null,

            'colors'         => $data['colors'] ?? $first['colors'] ?? null,
            'color_identity' => $data['color_identity'] ?? null,
            'legalities'     => $data['legalities'] ?? null,

            'reserved'       => $data['reserved'] ?? false,
            'game_changer'   => $data['game_changer'] ?? false,
            'foil'           => $data['foil'] ?? false,
            'nonfoil'        => $data['nonfoil'] ?? false,
            'finishes'       => $data['finishes'] ?? null,
            'oversized'      => $data['oversized'] ?? false,
            'promo'          => $data['promo'] ?? false,
            'reprint'        => $data['reprint'] ?? false,
            'variation'      => $data['variation'] ?? false,

            'set_id'         => $data['set_id'] ?? null,
            'set_code'       => $data['set'] ?? null,
            'set_name'       => $data['set_name'] ?? null,
            'set_type'       => $data['set_type'] ?? null,

            'collector_number' => $data['collector_number'] ?? null,
            'digital'        => $data['digital'] ?? false,
            'rarity'         => $data['rarity'] ?? null,
            'flavor_text'    => $data['flavor_text'] ?? $first['flavor_text'] ?? null,
            'card_back_id'   => $data['card_back_id'] ?? null,

            'artist'         => $data['artist'] ?? $first['artist'] ?? null,
            'artist_ids'     => $data['artist_ids'] ?? null,
            'illustration_id' => $data['illustration_id'] ?? $first['illustration_id'] ?? null,

            'border_color'   => $data['border_color'] ?? null,
            'frame'          => $data['frame'] ?? null,
            'frame_effects'  => $data['frame_effects'] ?? null,

            'prices'         => $data['prices'] ?? null,
            'price_eur'      => $data['prices']['eur'] ?? null,
            'price_eur_foil' => $data['prices']['eur_foil'] ?? null,
        ];
    }
}

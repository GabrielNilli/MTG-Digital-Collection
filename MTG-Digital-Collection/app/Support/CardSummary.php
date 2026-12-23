<?php

namespace App\Support;

use App\Models\Set;
use App\Models\Card;

final class CardSummary
{
    public static function collection(array $cards): array
    {
        $codes = array_unique(array_filter(array_column($cards, 'set')));

        $icons = Set::whereIn('code', $codes)
            ->pluck('icon_svg_uri', 'code')
            ->all();

        return array_map(fn(array $card) => self::fromScryfall($card, $icons), $cards);
    }

    public static function fromModel(Card $card): array
    {
        return self::fromScryfall(self::data($card));
    }

    /** A card from our database, shaped like Scryfall's answer. */
    public static function data(Card $card): array
    {
        return [
            ...$card->only([
                'id',
                'oracle_id',
                'name',
                'mana_cost',
                'type_line',
                'rarity',
                'lang',
                'finishes',
                'set_name',
                'collector_number',
                'image_uris',
                'card_faces',
                'prices',
            ]),
            'set'         => $card->set_code,
            'released_at' => $card->released_at?->toDateString(),
        ];
    }

    public static function fromScryfall(array $card, array $setIcons = []): array
    {
        $faces = $card['card_faces'] ?? [];
        $front = $faces[0] ?? [];
        $back  = $faces[1] ?? [];

        return [
            'id'               => $card['id'],
            'oracle_id'        => $card['oracle_id'] ?? $front['oracle_id'] ?? null,
            'name'             => $card['name'],
            'mana_cost'        => $card['mana_cost'] ?? $front['mana_cost'] ?? null,
            'type_line'        => $card['type_line'] ?? $front['type_line'] ?? null,
            'rarity'           => $card['rarity'] ?? null,
            'lang'             => $card['lang'] ?? 'en',
            'released_at'      => $card['released_at'] ?? null,
            'finishes'         => $card['finishes'] ?? [],

            'set_code'         => $card['set'] ?? null,
            'set_name'         => $card['set_name'] ?? null,
            'set_icon'         => $setIcons[$card['set'] ?? ''] ?? null,
            'collector_number' => $card['collector_number'] ?? null,

            'image_small'       => $card['image_uris']['small'] ?? $front['image_uris']['small'] ?? null,
            'image_normal'      => $card['image_uris']['normal'] ?? $front['image_uris']['normal'] ?? null,
            'has_back_face'     => isset($back['image_uris']),
            'image_back_normal' => $back['image_uris']['normal'] ?? null,
            'image_art_crop'    => $card['image_uris']['art_crop'] ?? $front['image_uris']['art_crop'] ?? null,

            'price_eur'        => $card['prices']['eur'] ?? null,
            'price_eur_foil'   => $card['prices']['eur_foil'] ?? null,
        ];
    }
}

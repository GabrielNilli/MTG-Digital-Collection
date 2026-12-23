<?php

namespace App\Support;

use Illuminate\Http\Request;

final class CardFilters
{
    private const COLORS   = ['W', 'U', 'B', 'R', 'G', 'C'];
    private const COSTS    = ['0', '1', '2', '3', '4', '5', '6', '7'];
    private const RARITIES = ['common', 'uncommon', 'rare', 'mythic'];
    private const TYPES    = [
        'creature',
        'instant',
        'sorcery',
        'artifact',
        'enchantment',
        'planeswalker',
        'battle',
        'land',
        'basic',
    ];

    private const FORMATS  = [
        'standard',
        'pioneer',
        'modern',
        'legacy',
        'vintage',
        'commander',
        'pauper',
    ];

    public static function fromRequest(Request $request): array
    {
        $set    = $request->string('set')->lower()->toString();
        $colors = str_split($request->string('colors')->upper()->toString());

        $type   = self::pick($request, 'type', self::TYPES);

        // Only basic lands have their own artist filter
        $artist = $type === 'basic'
            ? $request->string('artist')->replace('"', '')->trim()->limit(100, '')->toString()
            : '';

        return [
            'set'    => preg_match('/^[a-z0-9_]{2,20}$/', $set) ? $set : '',
            'colors' => implode('', array_intersect(self::COLORS, $colors)),
            'cost'   => self::pick($request, 'cost', self::COSTS),
            'rarity' => self::pick($request, 'rarity', self::RARITIES),
            'type'   => $type,
            'format' => self::pick($request, 'format', self::FORMATS),
            'artist' => $artist,
            'owned'  => self::pick($request, 'owned', ['yes', 'no']),
        ];
    }

    public static function toScryfall(array $filters): string
    {
        ['set' => $set, 'colors' => $colors, 'cost' => $cost, 'rarity' => $rarity, 'type' => $type, 'format' => $format, 'artist' => $artist] = $filters;

        return implode(' ', array_filter([
            $set !== '' ? "set:{$set}" : null,
            $colors !== '' ? (str_contains($colors, 'C') ? 'color=c' : "color<={$colors} -color=c") : null,
            $cost !== '' ? ($cost === '7' ? 'mv>=7' : "mv={$cost}") : null,
            $rarity !== '' ? "rarity:{$rarity}" : null,
            $type !== '' ? "type:{$type}" : null,
            $format !== '' ? "format:{$format}" : null,
            $artist !== '' ? "artist:\"{$artist}\"" : null,
        ]));
    }

    private static function pick(Request $request, string $key, array $allowed): string
    {
        $value = $request->string($key)->toString();

        return in_array($value, $allowed, true) ? $value : '';
    }
}

<?php

namespace App\Console\Commands;

use App\Models\Set;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

#[Signature('sets:import
            {--with-digital : Importa anche i set solo digitali (Arena, MTGO)}
            {--icons : Scarica le icone SVG in storage/app/public/sets}')]
#[Description('Importa o aggiorna tutti i set da Scryfall')]
class ImportSets extends Command
{

    public function handle(): int
    {
        $this->info('Scarico i set da Scryfall...');

        $sets = Http::withHeaders([
            'User-Agent' => config('services.scryfall.user_agent'),
            'Accept'     => 'application/json',
        ])
            ->timeout(30)
            ->get(config('services.scryfall.base_url') . '/sets')
            ->throw()
            ->json('data');

        if (! $this->option('with-digital')) {
            $sets = array_filter($sets, fn(array $s) => ! ($s['digital'] ?? false));
        }

        $rows = array_map(fn(array $s) => [
            'id'              => $s['id'],
            'code'            => $s['code'],
            'parent_set_code' => $s['parent_set_code'] ?? null,
            'mtgo_code'       => $s['mtgo_code'] ?? null,
            'arena_code'      => $s['arena_code'] ?? null,
            'tcgplayer_id'    => $s['tcgplayer_id'] ?? null,
            'name'            => $s['name'],
            'set_type'        => $s['set_type'],
            'released_at'     => $s['released_at'] ?? null,
            'card_count'      => $s['card_count'] ?? 0,
            'uri'             => $s['uri'] ?? null,
            'scryfall_uri'    => $s['scryfall_uri'] ?? null,
            'search_uri'      => $s['search_uri'] ?? null,
            'icon_svg_uri'    => $s['icon_svg_uri'] ?? null,
            'digital'         => $s['digital'] ?? false,
            'nonfoil_only'    => $s['nonfoil_only'] ?? false,
            'foil_only'       => $s['foil_only'] ?? false,
        ], array_values($sets));

        $updateColumns = array_diff(array_keys($rows[0]), ['id']);

        foreach (array_chunk($rows, 200) as $chunk) {
            Set::upsert($chunk, ['id'], $updateColumns);
        }

        $this->info('Set salvati: ' . count($rows));

        if ($this->option('icons')) {
            $this->downloadIcons($rows);
        }

        return self::SUCCESS;
    }

    private function downloadIcons(array $rows): void
    {
        $disk = Storage::disk('public');
        $bar  = $this->output->createProgressBar(count($rows));

        foreach ($rows as $row) {
            $path = "sets/{$row['code']}.svg";

            if ($row['icon_svg_uri'] && ! $disk->exists($path)) {
                $svg = Http::withHeaders(['User-Agent' => config('services.scryfall.user_agent')])
                    ->get($row['icon_svg_uri']);

                if ($svg->successful()) {
                    $disk->put($path, $svg->body());
                }
            }

            $bar->advance();
        }

        $bar->finish();
        $this->newLine();
        $this->info('Icone pronte in storage/app/public/sets');
    }
}

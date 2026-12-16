<?php

namespace App\Console\Commands;

use App\Models\Set;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

#[Signature('sets:import')]
#[Description('Importa o aggiorna tutti i set da Scryfall')]
class ImportSets extends Command
{
    /**
     * Execute the console command.
     */
    public function handle()
    {
        $sets = Http::withHeaders(
            [
                'User-Agent' => config('services.scryfall.user_agent'),
                'Accept'     => 'application/json',
            ]
        )
            ->timeout(30)
            ->get(config('services.scryfall.base_url') . '/sets')
            ->throw()
            ->json('data');

        $sets = array_filter($sets, fn($s) => ! ($s['digital'] ?? false));

        $rows = array_map(fn($set) => [
            'id'              => $set['id'],
            'code'            => $set['code'],
            'parent_set_code' => $set['parent_set_code'] ?? null,
            'mtgo_code'       => $set['mtgo_code'] ?? null,
            'arena_code'      => $set['arena_code'] ?? null,
            'tcgplayer_id'    => $set['tcgplayer_id'] ?? null,
            'name'            => $set['name'],
            'released_at'     => $set['released_at'] ?? null,
            'set_type'        => $set['set_type'],
            'card_count'      => $set['card_count'] ?? 0,
            'digital'         => $set['digital'] ?? false,
            'nonfoil_only'    => $set['nonfoil_only'] ?? false,
            'foil_only'       => $set['foil_only'] ?? false,
            'icon_svg_uri'    => $set['icon_svg_uri'] ?? null,
        ], array_values($sets));

        $updateColumns = array_diff(array_keys($rows[0]), ['id']);
        $affected = 0;

        foreach (array_chunk($rows, 200) as $chunk) {
            $affected += Set::upsert($chunk, ['id'], $updateColumns);
        }

        $this->info("Righe preparate: " . count($rows));
        $this->info("Righe scritte: {$affected}");
        $this->info("Set nel DB: " . Set::count());
        $this->info("DB: " . config('database.default') . ' → ' . DB::connection()->getDatabaseName());

        $this->info('Set Salvati: ' . count($rows));
        return self::SUCCESS;
    }
}


//  "object" => "set"
//   "id" => "1c75c20b-221e-47c5-83be-f3be4c15087d"
//   "code" => "mdd"
//   "mtgo_code" => "mdd"
//   "arena_code" => "mdd"
//   "tcgplayer_id" => 24909
//   "name" => "Marvel: Darkhold Destiny"
//   "uri" => "https://api.scryfall.com/sets/1c75c20b-221e-47c5-83be-f3be4c15087d"
//   "scryfall_uri" => "https://scryfall.com/sets/mdd"
//   "search_uri" => "https://api.scryfall.com/cards/search?include_extras=true&include_variations=true&order=set&q=e%3Amdd&unique=prints"
//   "released_at" => "2027-04-09"
//   "set_type" => "expansion"
//   "card_count" => 12
//   "digital" => false
//   "nonfoil_only" => false
//   "foil_only" => false
//   "icon_svg_uri" => "https://svgs.scryfall.io/sets/mdd.svg?1797224400"

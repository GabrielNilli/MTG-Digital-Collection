<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cards', function (Blueprint $table) {

            // --------------  IDENTIFIERS  --------------
            $table->uuid('id')->primary();
            $table->uuid('oracle_id')->nullable();
            $table->json('multiverse_ids')->nullable();

            $table->unsignedBigInteger('mtgo_id')->nullable();
            $table->unsignedBigInteger('arena_id')->nullable();
            $table->unsignedBigInteger('tcgplayer_id')->nullable();
            $table->unsignedBigInteger('cardmarket_id')->nullable();

            // --------------  BASIC INFO  --------------
            $table->string('name');
            $table->string('lang', 10)->nullable();
            $table->date('released_at')->nullable();

            // --------------  GAMEPLAY  --------------
            $table->string('mana_cost')->nullable();
            $table->decimal('cmc', 5, 1)->nullable();
            $table->string('type_line')->nullable();
            $table->text('oracle_text')->nullable();
            $table->string('power')->nullable();
            $table->string('toughness')->nullable();

            // --------------  IMAGES  --------------
            $table->json('image_uris')->nullable();
            $table->json('card_faces')->nullable();

            // --------------  COLORS  --------------
            $table->json('colors')->nullable();
            $table->json('color_identity')->nullable();

            // --------------  LEGALITIES  --------------
            $table->json('legalities')->nullable();

            // --------------  CARD ATTRIBUTES  --------------
            $table->boolean('reserved')->default(false);
            $table->boolean('game_changer')->default(false);
            $table->boolean('foil')->default(false);
            $table->boolean('nonfoil')->default(false);
            $table->json('finishes')->nullable();
            $table->boolean('oversized')->default(false);
            $table->boolean('promo')->default(false);
            $table->boolean('reprint')->default(false);
            $table->boolean('variation')->default(false);

            // --------------  SET RELATION  --------------
            $table->uuid('set_id')->nullable();
            $table->string('set_code', 20)->nullable();
            $table->string('set_name')->nullable();
            $table->string('set_type')->nullable();

            // --------------  COLLECTOR INFO  --------------
            $table->string('collector_number')->nullable();
            $table->boolean('digital')->default(false);
            $table->string('rarity')->nullable();
            $table->text('flavor_text')->nullable();
            $table->uuid('card_back_id')->nullable();

            // --------------  ARTIST  --------------
            $table->string('artist')->nullable();
            $table->json('artist_ids')->nullable();
            $table->uuid('illustration_id')->nullable();

            // --------------  FRAME  --------------
            $table->string('border_color')->nullable();
            $table->string('frame')->nullable();
            $table->json('frame_effects')->nullable();

            // --------------  PRICES  --------------
            $table->json('prices')->nullable();
            $table->decimal('price_eur', 10, 2)->nullable();
            $table->decimal('price_eur_foil', 10, 2)->nullable();

            // --------------  TIMESTAMPS  --------------
            $table->timestamps();

            // --------------  INDEXES  --------------
            $table->unique(['set_code', 'collector_number', 'lang']);
            $table->index('oracle_id');
            $table->index('set_id');
            $table->index('name');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cards');
    }
};

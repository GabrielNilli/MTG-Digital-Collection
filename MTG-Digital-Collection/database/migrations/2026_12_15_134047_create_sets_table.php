<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sets', function (Blueprint $table) {

            // --------------  IDENTIFIERS  --------------
            $table->uuid('id')->primary();
            $table->string('code', 20);
            $table->string('parent_set_code', 20)->nullable();
            $table->string('mtgo_code', 20)->nullable();
            $table->string('arena_code', 20)->nullable();
            $table->unsignedBigInteger('tcgplayer_id')->nullable();

            // --------------  BASIC INFO  --------------
            $table->string('name');
            $table->string('set_type', 50);
            $table->date('released_at')->nullable();
            $table->unsignedInteger('card_count')->default(0);

            // --------------  URLS  --------------
            $table->text('uri')->nullable();
            $table->text('scryfall_uri')->nullable();
            $table->text('search_uri')->nullable();
            $table->text('icon_svg_uri')->nullable();

            // --------------  ATTRIBUTES  --------------
            $table->boolean('digital')->default(false);
            $table->boolean('nonfoil_only')->default(false);
            $table->boolean('foil_only')->default(false);

            // --------------  TIMESTAMPS  --------------
            $table->timestamps();

            // --------------  INDEXES  --------------
            $table->unique('code');
            $table->index('parent_set_code');
            $table->index('name');
            $table->index('released_at');
            $table->index('set_type');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sets');
    }
};

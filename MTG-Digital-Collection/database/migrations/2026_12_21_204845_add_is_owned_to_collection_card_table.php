<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const VARIANT = ['collection_id', 'card_id', 'language', 'condition', 'finish'];

    public function up(): void
    {
        Schema::table('collection_card', function (Blueprint $table) {
            $table->boolean('is_owned')->default(true);
        });

        // Owned and missing copies of the same card are two separate rows
        Schema::table('collection_card', function (Blueprint $table) {
            $table->unique([...self::VARIANT, 'is_owned'], 'collection_card_owned_unique');
            $table->dropUnique('collection_card_variant_unique');
        });
    }

    public function down(): void
    {
        Schema::table('collection_card', function (Blueprint $table) {
            $table->unique(self::VARIANT, 'collection_card_variant_unique');
            $table->dropUnique('collection_card_owned_unique');
        });

        Schema::table('collection_card', function (Blueprint $table) {
            $table->dropColumn('is_owned');
        });
    }
};

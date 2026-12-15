<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('collection_card', function (Blueprint $table) {

            // --------------  IDENTIFIERS  --------------
            $table->id();
            $table->foreignId('collection_id')->constrained()->cascadeOnDelete();
            $table->uuid('card_id');
            $table->foreign('card_id')->references('id')->on('cards')->cascadeOnDelete();

            // --------------  CARD INFO  --------------
            $table->string('language', 10)->default('en');
            $table->string('condition', 30)->default('NM');
            $table->string('finish', 20)->default('nonfoil');
            $table->unsignedInteger('quantity')->default(1);
            $table->text('notes')->nullable();

            // --------------  TIMESTAMPS  --------------
            $table->timestamps();

            // --------------  INDEXES  --------------
            $table->unique(['collection_id', 'card_id', 'language', 'condition', 'finish'], 'collection_card_variant_unique');
            $table->index('card_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('collection_card');
    }
};

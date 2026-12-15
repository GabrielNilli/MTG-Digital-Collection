<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('binder_card', function (Blueprint $table) {

            // --------------  IDENTIFIERS  --------------
            $table->id();
            $table->foreignId('binder_id')->constrained()->cascadeOnDelete();
            $table->foreignId('collection_card_id')->constrained('collection_card')->cascadeOnDelete();

            // --------------  POSITION  --------------
            $table->unsignedInteger('page');
            $table->unsignedTinyInteger('row');
            $table->unsignedTinyInteger('column');

            // --------------  TIMESTAMPS  --------------
            $table->timestamps();

            // --------------  INDEXES  --------------
            $table->unique(['binder_id', 'page', 'row', 'column']);
            $table->index('collection_card_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('binder_card');
    }
};

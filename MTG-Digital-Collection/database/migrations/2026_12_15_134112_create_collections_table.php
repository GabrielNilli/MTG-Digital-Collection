<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('collections', function (Blueprint $table) {

            // --------------  IDENTIFIERS  --------------
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();

            // --------------  BASIC INFO  --------------
            $table->string('name');
            $table->text('description')->nullable();

            // --------------  CUSTOMIZATION  --------------
            $table->string('color', 20)->nullable();
            $table->string('icon')->nullable();
            $table->string('cover_image')->nullable();

            // --------------  SETTINGS  --------------
            $table->boolean('is_public')->default(false);

            // --------------  TIMESTAMPS  --------------
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('collections');
    }
};

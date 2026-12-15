<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('binders', function (Blueprint $table) {

            // --------------  IDENTIFIERS  --------------
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();

            // --------------  BASIC INFO  --------------
            $table->string('name');
            $table->text('description')->nullable();

            // --------------  LAYOUT  --------------
            // griglia di una pagina, es. 3x3 = binder da 9 tasche
            $table->unsignedTinyInteger('rows')->default(3);
            $table->unsignedTinyInteger('columns')->default(3);
            $table->unsignedInteger('pages')->nullable();

            // --------------  CUSTOMIZATION  --------------
            $table->string('color', 20)->nullable();

            // --------------  TIMESTAMPS  --------------
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('binders');
    }
};

<?php

use App\Http\Controllers\CollectionCardController;
use App\Http\Controllers\CollectionController;
use App\Http\Controllers\SearchController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->group(function () {
    // =================================
    //  PAGES
    // =================================
    Route::get('search', [SearchController::class, 'index'])->name('search');
    Route::get('collections', [CollectionController::class, 'index'])->name('collections');
    Route::get('collections/{id}', [CollectionController::class, 'show'])
        ->whereNumber('id')
        ->name('collections.show');
    Route::inertia('binders', 'binders/index')->name('binders');

    // =================================
    //  JSON DATA
    // =================================
    Route::get('search/autocomplete', [SearchController::class, 'autocomplete'])
        ->middleware('throttle:60,1')
        ->name('search.autocomplete');

    Route::get('cards/{oracleId}/printings', [SearchController::class, 'printings'])
        ->whereUuid('oracleId')
        ->name('cards.printings');

    // =================================
    //  ACTIONS
    // =================================
    Route::post('collections', [CollectionController::class, 'store'])
        ->name('collections.store');

    Route::patch('collections/{id}', [CollectionController::class, 'update'])
        ->whereNumber('id')
        ->name('collections.update');

    Route::delete('collections/{id}', [CollectionController::class, 'destroy'])
        ->whereNumber('id')
        ->name('collections.destroy');

    Route::post('collections/cards', [CollectionCardController::class, 'store'])
        ->name('collections.cards.store');

    Route::patch('collections/cards/{id}', [CollectionCardController::class, 'update'])
        ->whereNumber('id')
        ->name('collections.cards.update');

    Route::delete('collections/cards/{id}', [CollectionCardController::class, 'destroy'])
        ->whereNumber('id')
        ->name('collections.cards.destroy');

    Route::put('collections/cards/{id}/cover', [CollectionCardController::class, 'cover'])
        ->whereNumber('id')
        ->name('collections.cards.cover');

    Route::put('collections/cards/{id}/version', [CollectionCardController::class, 'version'])
        ->whereNumber('id')
        ->name('collections.cards.version');

    Route::put('collections/cards/{id}/owned', [CollectionCardController::class, 'owned'])
        ->whereNumber('id')
        ->name('collections.cards.owned');

    Route::post('collections/cards/bulk', [CollectionCardController::class, 'bulk'])
        ->name('collections.cards.bulk');
});

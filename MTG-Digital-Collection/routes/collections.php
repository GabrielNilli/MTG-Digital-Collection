<?php

use App\Http\Controllers\CollectionCardController;
use App\Http\Controllers\SearchController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->group(function () {
    // =================================
    //  PAGES
    // =================================
    Route::get('search', [SearchController::class, 'index'])->name('search');
    Route::inertia('collections', 'collections/index')->name('collections');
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
    Route::post('collections/cards', [CollectionCardController::class, 'store'])
        ->name('collections.cards.store');
});

<?php

use App\Http\Controllers\CollectionCardController;
use App\Http\Controllers\SearchController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');

    Route::get('search', [SearchController::class, 'index'])
        ->name('search');

    Route::get('search/autocomplete', [SearchController::class, 'autocomplete'])
        ->middleware('throttle:60,1')
        ->name('search.autocomplete');

    Route::get('cards/{oracleId}/printings', [SearchController::class, 'printings'])
        ->whereUuid('oracleId')
        ->name('cards.printings');

    Route::post('collection/cards', [CollectionCardController::class, 'store'])
        ->name('collection.cards.store');
});

require __DIR__ . '/settings.php';

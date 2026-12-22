<?php

use App\Http\Controllers\BinderCardController;
use App\Http\Controllers\BinderController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->group(function () {
    // =================================
    //  PAGES
    // =================================
    Route::get('binders', [BinderController::class, 'index'])->name('binders');
    Route::get('binders/{id}', [BinderController::class, 'show'])
        ->whereNumber('id')
        ->name('binders.show');

    // =================================
    //  JSON DATA
    // =================================
    Route::get('binders/candidates', [BinderController::class, 'candidates'])
        ->name('binders.candidates');

    // =================================
    //  ACTIONS
    // =================================
    Route::post('binders', [BinderController::class, 'store'])
        ->name('binders.store');

    Route::delete('binders/{id}', [BinderController::class, 'destroy'])
        ->whereNumber('id')
        ->name('binders.destroy');

    Route::post('binders/{id}/cards', [BinderCardController::class, 'store'])
        ->whereNumber('id')
        ->name('binders.cards.store');

    Route::patch('binders/{id}', [BinderController::class, 'update'])
        ->whereNumber('id')
        ->name('binders.update');

    Route::patch('binders/cards/{id}', [BinderCardController::class, 'update'])
        ->whereNumber('id')
        ->name('binders.cards.update');

    Route::delete('binders/cards/{id}', [BinderCardController::class, 'destroy'])
        ->whereNumber('id')
        ->name('binders.cards.destroy');
});

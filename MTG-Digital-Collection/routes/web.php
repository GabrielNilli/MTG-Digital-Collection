<?php

use App\Http\Controllers\HomeController;
use Illuminate\Support\Facades\Route;

// =================================
//  REDIRECT
// =================================
Route::redirect('/', '/dashboard')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [HomeController::class, 'index'])->name('dashboard');
});

// =================================
//  REQUIRE
// =================================
require __DIR__ . '/settings.php';
require __DIR__ . '/collections.php';
require __DIR__ . '/binders.php';

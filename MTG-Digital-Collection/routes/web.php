<?php

use Illuminate\Support\Facades\Route;

// =================================
//  REDIRECT
// =================================
Route::redirect('/', '/dashboard')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

// =================================
//  REQUIRE
// =================================
require __DIR__ . '/settings.php';
require __DIR__ . '/collections.php';

<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;
use App\Services\Scryfall;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('sets:import')->weeklyOn(1, '4:00');

// Artists and editions of the basic lands, ready before the search page asks for them
Schedule::call(fn(Scryfall $scryfall) => $scryfall->basicLands(refresh: true))
    ->name('basic-lands:refresh')
    ->weeklyOn(1, '4:30');

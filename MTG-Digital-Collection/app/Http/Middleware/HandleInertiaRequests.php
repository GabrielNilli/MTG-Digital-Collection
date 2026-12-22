<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use App\Models\Binder;
use App\Models\Collection;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',

            // Owned copies, for the user box at the bottom of the sidebar
            'cardCount' => fn() => (int) $request->user()?->collectionCards()
                ->where('is_owned', true)
                ->sum('quantity'),

            // Links to each collection and binder, in the empty part of the sidebar
            'shortcuts' => fn() => $request->user() ? [
                'collections' => $request->user()->collections()
                    ->withProgress()
                    ->orderBy('name')
                    ->get(['id', 'name', 'icon', 'color'])
                    ->map(function (Collection $collection) {
                        $owned = (int) $collection->owned_copies;
                        $total = $owned + (int) $collection->missing_copies;

                        return [
                            ...$collection->only(['id', 'name', 'icon', 'color']),
                            // Rounded down, like the collection pages: 100% only when nothing is missing
                            'percent' => $total > 0 ? intdiv($owned * 100, $total) : 0,
                        ];
                    }),
                'binders' => $request->user()->binders()
                    ->withCount('slots')
                    ->orderBy('name')
                    ->get(['id', 'name', 'color'])
                    ->map(fn(Binder $binder) => [
                        ...$binder->only(['id', 'name', 'color']),
                        'cards' => $binder->slots_count,
                    ]),
            ] : null,
        ];
    }
}

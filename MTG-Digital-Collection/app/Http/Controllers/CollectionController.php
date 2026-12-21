<?php

namespace App\Http\Controllers;

use App\Models\Collection;
use App\Models\CollectionCard;
use App\Support\CardSummary;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;

class CollectionController extends Controller
{
    private const PER_PAGE = 36;

    public function index(Request $request): Response
    {
        $collections = $request->user()->collections()
            ->withSum('items', 'quantity')
            ->orderBy('name')
            ->get();

        return Inertia::render('collections/index', [
            'collections' => $collections->map(
                fn(Collection $collection) => $this->summary($collection)
            ),
        ]);
    }

    public function show(Request $request, int $id): Response|RedirectResponse
    {
        // Only among the user's own collections: anything else is a 404
        $collection = $request->user()->collections()
            ->withSum('items', 'quantity')
            ->findOrFail($id);

        $items = $collection->items()
            ->with('card')
            ->latest('id')
            ->paginate(self::PER_PAGE);

        // The last card of the last page was removed: go back to a page that exists
        if ($items->currentPage() > $items->lastPage()) {
            return to_route('collections.show', ['id' => $id, 'page' => $items->lastPage()]);
        }

        return Inertia::render('collections/show', [
            'collection' => $this->summary($collection),
            'items'      => $items->getCollection()->map(fn(CollectionCard $item) => [
                'id'        => $item->id,
                'quantity'  => $item->quantity,
                'is_owned'  => $item->is_owned,
                'finish'    => $item->finish,
                'condition' => $item->condition,
                'language'  => $item->language,
                'card'      => CardSummary::fromModel($item->card),
            ]),
            'page'     => $items->currentPage(),
            'lastPage' => $items->lastPage(),
            'collections' => $request->user()->collections()
                ->orderByRaw('id = ? desc', [$collection->id])
                ->orderBy('name')
                ->get(['id', 'name']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name'  => $this->nameRules($request),
            'cover' => ['nullable', 'image', 'max:2048'],
        ]);

        $request->user()->collections()->create($this->storeCover($data));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Collection created.']);

        return back();
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $collection = $request->user()->collections()->findOrFail($id);

        $data = $request->validate([
            'name'        => $this->nameRules($request, $collection),
            'description' => ['nullable', 'string', 'max:1000'],
            'color'       => ['nullable', 'hex_color'],
            'icon'        => ['nullable', Rule::in(Collection::ICONS)],
            'cover'       => ['nullable', 'image', 'max:2048'],
        ]);

        // An unchecked checkbox is not sent at all: boolean() reads it as false
        $data['is_public'] = $request->boolean('is_public');

        if ($request->boolean('remove_cover')) {
            $data['cover_image'] = null;
        }

        // After remove_cover: a new photo wins over the checkbox
        $collection->update($this->storeCover($data));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Collection saved.']);

        return back();
    }

    public function destroy(Request $request, int $id): RedirectResponse
    {
        // Its cards are removed too, by the cascade in the database
        $request->user()->collections()->findOrFail($id)->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Collection deleted.']);

        return to_route('collections');
    }

    /** Required, and unique among the user's own collections. */
    private function nameRules(Request $request, ?Collection $current = null): array
    {
        return [
            'required',
            'string',
            'max:255',
            Rule::unique('collections')
                ->where('user_id', $request->user()->id)
                ->ignore($current),
        ];
    }

    /** Saves the uploaded photo, if there is one, and keeps its path as the cover. */
    private function storeCover(array $data): array
    {
        $photo = Arr::pull($data, 'cover');

        if ($photo instanceof UploadedFile) {
            $data['cover_image'] = $photo->store('covers', 'public');
        }

        return $data;
    }

    private function summary(Collection $collection): array
    {
        return [
            ...$collection->only([
                'id',
                'name',
                'description',
                'color',
                'icon',
                'is_public',
            ]),
            'cover_image' => $collection->cover_url,
            'total'       => (int) $collection->items_sum_quantity,
        ];
    }
}

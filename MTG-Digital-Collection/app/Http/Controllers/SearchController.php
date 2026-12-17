<?php

namespace App\Http\Controllers;

use App\Services\Scryfall;
use App\Support\CardSummary;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SearchController extends Controller
{
    public function __construct(private Scryfall $scryfall) {}

    public function index(Request $request): Response
    {
        $query = $request->string('q')->trim()->toString();
        $page  = max(1, $request->integer('page', 1));

        $result = ['data' => [], 'has_more' => false, 'total_cards' => 0];
        $error  = null;

        if ($query !== '') {
            try {
                $result = $this->scryfall->search($query, $page);
            } catch (RequestException $e) {
                if ($e->response->status() !== 400) {
                    throw $e;
                }
                $error = $e->response->json('details', 'Ricerca non valida');
            }
        }

        return Inertia::render('search/index', [
            'query'   => $query,
            'page'    => $page,
            'cards'   => CardSummary::collection($result['data']),
            'hasMore' => $result['has_more'],
            'total'   => $result['total_cards'],
            'error'   => $error,
        ]);
    }

    public function autocomplete(Request $request): JsonResponse
    {
        return response()->json(
            $this->scryfall->autocomplete($request->string('q')->toString())
        );
    }

    public function printings(string $oracleId): JsonResponse
    {
        return response()->json(
            CardSummary::collection($this->scryfall->printings($oracleId))
        );
    }
}

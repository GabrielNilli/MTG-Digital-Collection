<?php

namespace App\Http\Requests;

use App\Models\CollectionCard;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCollectionCardRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'scryfall_id'   => ['required', 'uuid'],
            'collection_id' => ['nullable', 'integer'],
            'binder_id'     => ['nullable', 'integer'],
            'language'      => ['required', Rule::in(array_keys(CollectionCard::LANGUAGES))],
            'condition'     => ['required', Rule::in(array_keys(CollectionCard::CONDITIONS))],
            'finish'        => ['required', Rule::in(CollectionCard::FINISHES)],
            'quantity'      => ['required', 'integer', 'min:1', 'max:999'],
            'notes'         => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'scryfall_id.required' => 'Nessuna carta selezionata.',
            'quantity.min'         => 'La quantità deve essere almeno 1.',
        ];
    }
}

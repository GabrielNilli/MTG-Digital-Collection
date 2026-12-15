<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Set extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'released_at'  => 'date',
            'card_count'   => 'integer',
            'digital'      => 'boolean',
            'nonfoil_only' => 'boolean',
            'foil_only'    => 'boolean',
        ];
    }

    public function cards(): HasMany
    {
        return $this->hasMany(Card::class, 'set_id');
    }
}

<?php

namespace App\Models;

use App\Models\BinderCard;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Binder extends Model
{
    protected $fillable = [
        'name',
        'description',
        'rows',
        'columns',
        'pages',
        'color',
    ];

    protected function casts(): array
    {
        return [
            'rows'    => 'integer',
            'columns' => 'integer',
            'pages'   => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function slots(): HasMany
    {
        return $this->hasMany(BinderCard::class)
            ->orderBy('page')
            ->orderBy('row')
            ->orderBy('column');
    }

    public function slotsPerPage(): int
    {
        return $this->rows * $this->columns;
    }
}

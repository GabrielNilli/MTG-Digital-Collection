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

    /**
     * Without a page limit there is always an empty page after the last card,
     * and the last two open pages are both there: the last page is 1, 3, 5...
     */
    public function lastPage(): int
    {
        if ($this->pages !== null) {
            return $this->pages;
        }

        $next = (int) $this->slots()->reorder()->max('page') + 1;

        return $next % 2 === 0 ? $next + 1 : $next;
    }

    public function slots(): HasMany
    {
        return $this->hasMany(BinderCard::class)
            ->orderBy('page')
            ->orderBy('row')
            ->orderBy('column');
    }

    /** The first empty pockets, page by page and row by row. */
    public function freePockets(int $count): array
    {
        $taken = $this->slots()
            ->get(['page', 'row', 'column'])
            ->map(fn(BinderCard $slot) => "{$slot->page}-{$slot->row}-{$slot->column}")
            ->flip();

        $free = [];

        for ($page = 1; $this->pages === null || $page <= $this->pages; $page++) {
            for ($row = 1; $row <= $this->rows; $row++) {
                for ($column = 1; $column <= $this->columns; $column++) {
                    if (count($free) === $count) {
                        return $free;
                    }

                    if (! $taken->has("{$page}-{$row}-{$column}")) {
                        $free[] = ['page' => $page, 'row' => $row, 'column' => $column];
                    }
                }
            }
        }

        // A page limit was reached: fewer pockets than asked
        return $free;
    }

    public function slotsPerPage(): int
    {
        return $this->rows * $this->columns;
    }
}

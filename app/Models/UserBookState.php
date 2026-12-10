<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserBookState extends Model
{
    protected $fillable = [
        'user_id',
        'book_id',
        'saved_at',
        'first_opened_at',
        'last_opened_at',
        'read_count',
        'read_at',
    ];

    protected function casts(): array
    {
        return [
            'saved_at' => 'datetime',
            'first_opened_at' => 'datetime',
            'last_opened_at' => 'datetime',
            'read_at' => 'datetime',
            'read_count' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function book(): BelongsTo
    {
        return $this->belongsTo(Book::class);
    }
}

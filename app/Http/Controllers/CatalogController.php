<?php

namespace App\Http\Controllers;

use App\Models\Book;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class CatalogController extends Controller
{
    public function index(Request $request): Response
    {
        $books = Book::query()
            ->with(['author:id,name', 'genres:id,genre_name'])
            ->withCount('reviews')
            ->withAvg('reviews', 'stars')
            ->latest()
            ->paginate(12);
        $states = $request->user()->bookStates()
            ->whereIn('book_id', $books->getCollection()->pluck('id'))
            ->get(['book_id', 'saved_at', 'read_at'])
            ->keyBy('book_id');

        return Inertia::render('catalog/index', [
            'books' => $books->through(fn (Book $book) => [
                'id' => $book->id,
                'title' => $book->title,
                'author' => $book->author?->name ?? $book->author_name,
                'genres' => $book->genres->pluck('genre_name')->values(),
                'image' => $book->image
                    ? (filter_var($book->image, FILTER_VALIDATE_URL)
                        ? $book->image
                        : Storage::disk('public')->url($book->image))
                    : null,
                'rating' => $book->reviews_avg_stars !== null ? round((float) $book->reviews_avg_stars, 1) : null,
                'reviewCount' => $book->reviews_count,
                'isSaved' => $states->get($book->id)?->saved_at !== null,
                'isRead' => $states->get($book->id)?->read_at !== null,
            ]),
        ]);
    }
}

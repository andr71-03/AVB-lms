<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Genre;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class GenreController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->input('search');

        return Inertia::render('genres/index', [
            'genres' => Genre::query()
                ->with('books:id,title')
                ->when(is_string($search) && $search !== '', fn ($query) => $query->where(function ($matches) use ($search) {
                    $matches->where('genre_name', 'like', "%{$search}%")
                        ->orWhereHas('books', fn ($books) => $books->where('title', 'like', "%{$search}%"));
                }))
                ->latest()
                ->orderByDesc('id')
                ->get(),
            'allBooks' => Book::query()->orderBy('title')->get(['id', 'title']),
            'filters' => ['search' => is_string($search) ? $search : ''],
        ]);
    }

    public function syncBooks(Request $request, Genre $genre): RedirectResponse
    {
        $validated = $request->validate([
            'book_ids' => ['present', 'array'],
            'book_ids.*' => ['required', 'integer', 'distinct', 'exists:books,id'],
        ]);

        $genre->books()->sync($validated['book_ids']);

        return to_route('genres.index');
    }

    public function create()
    {
        return Inertia::render('genres/create');
    }

    public function store(Request $request)
    {
        Genre::create($request->validate([
            'genre_name' => ['required', 'string', 'max:255', 'unique:genres,genre_name'],
        ]));

        return to_route('genres.index');
    }

    public function show(Genre $genre)
    {
        $genre->load('books:id,title');

        return Inertia::render('genres/show', [
            'genre' => [
                'id' => $genre->id,
                'name' => $genre->genre_name,
                'books' => $genre->books->map(fn ($book) => [
                    'id' => $book->id,
                    'title' => $book->title,
                ])->values(),
            ],
        ]);
    }

    public function edit(Genre $genre)
    {
        return Inertia::render('genres/edit', ['genre' => $genre]);
    }

    public function update(Request $request, Genre $genre)
    {
        $genre->update($request->validate([
            'genre_name' => ['required', 'string', 'max:255', Rule::unique('genres', 'genre_name')->ignore($genre->id)],
        ]));

        return to_route('genres.index');
    }

    public function destroy(Genre $genre)
    {
        $genre->books()->detach();
        $genre->delete();

        return to_route('genres.index');
    }
}

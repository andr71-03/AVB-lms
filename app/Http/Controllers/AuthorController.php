<?php

namespace App\Http\Controllers;

use App\Models\Author;
use App\Models\Publisher;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AuthorController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->input('search');

        return Inertia::render('authors/index', [
            'authors' => Author::query()
                ->with([
                    'publisher:id,publisher_name',
                    'profile:id,author_id,bio',
                    'books:id,author_id,title',
                ])
                ->when(is_string($search) && $search !== '', fn ($query) => $query->where(function ($query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhereHas('publisher', fn ($query) => $query->where('publisher_name', 'like', "%{$search}%"))
                        ->orWhereHas('profile', fn ($query) => $query->where('bio', 'like', "%{$search}%"))
                        ->orWhereHas('books', fn ($query) => $query->where('title', 'like', "%{$search}%"));
                }))
                ->latest()
                ->paginate(10)
                ->withQueryString(),
            'filters' => ['search' => is_string($search) ? $search : ''],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('authors/create', [
            'publishers' => Publisher::query()->select(['id', 'publisher_name'])->orderBy('publisher_name')->get(),
        ]);
    }

    public function store(Request $request)
    {
        Author::create($request->validate([
            'name' => ['required', 'string', 'max:255'],
            'publisher_id' => ['nullable', 'integer', 'exists:publishers,id'],
        ]));

        return to_route('authors.index');
    }

    public function show(Author $author)
    {
        $author->load([
            'publisher:id,publisher_name',
            'profile:id,author_id,bio',
            'books:id,author_id,title',
        ]);

        return Inertia::render('authors/show', [
            'author' => [
                'id' => $author->id,
                'name' => $author->name,
                'publisher' => $author->publisher ? [
                    'id' => $author->publisher->id,
                    'name' => $author->publisher->publisher_name,
                ] : null,
                'profileId' => $author->profile?->id,
                'biography' => $author->profile?->bio,
                'books' => $author->books->map(fn ($book) => [
                    'id' => $book->id,
                    'title' => $book->title,
                ])->values(),
            ],
        ]);
    }

    public function edit(Author $author): Response
    {
        return Inertia::render('authors/edit', [
            'author' => $author,
            'publishers' => Publisher::query()->select(['id', 'publisher_name'])->orderBy('publisher_name')->get(),
        ]);
    }

    public function update(Request $request, Author $author)
    {
        $author->update($request->validate([
            'name' => ['required', 'string', 'max:255'],
            'publisher_id' => ['nullable', 'integer', 'exists:publishers,id'],
        ]));

        return to_route('authors.index');
    }

    public function destroy(Author $author)
    {
        if ($author->books()->exists()) {
            return back()->withErrors([
                'author' => 'This author cannot be deleted while books are assigned to them.',
            ]);
        }

        $author->delete();

        return to_route('authors.index');
    }
}

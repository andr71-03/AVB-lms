<?php

namespace App\Http\Controllers;

use App\Http\Requests\Book\BookRequest;
use App\Models\Author;
use App\Models\Book;
use App\Models\Genre;
use App\Models\Publisher;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class BookController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $search = $request->input('search');
        $books = Book::select(['id', 'author_id', 'author_name', 'publisher_id', 'owner_id', 'title', 'slug', 'isbn', 'description', 'image', 'created_at'])->with([
            'author:id,publisher_id,name',
            'publisher:id,publisher_name',
        ])->when(is_string($search) && $search !== '', fn ($query) => $query->where('title', 'like', "%{$search}%"))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('books/index', [
            'books' => $books,
            'filters' => ['search' => is_string($search) ? $search : ''],
            'authors' => Author::query()->select(['id', 'name'])->orderBy('name')->get(),
            'publishers' => Publisher::query()->select(['id', 'publisher_name'])->orderBy('publisher_name')->get(),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return Inertia::render('books/create', [
            'authors' => Author::query()->select(['id', 'name'])->orderBy('name')->get(),
            'publishers' => Publisher::query()->select(['id', 'publisher_name'])->orderBy('publisher_name')->get(),
            'genres' => Genre::query()->select(['id', 'genre_name'])->orderBy('genre_name')->get(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(BookRequest $request)
    {
        $data = $request->validated();
        $data['image'] = $request->file('image')?->store('books', 'public')
            ?? ($data['image_url'] ?? null);
        unset($data['image_url']);
        $genreIds = $data['genres'] ?? [];
        unset($data['genres']);

        DB::transaction(function () use ($data, $genreIds) {
            $book = Book::create($data);
            $book->genres()->sync($genreIds);
        });

        return to_route('books.index');
    }

    /**
     * Display the specified resource.
     */
    public function show(Book $book)
    {
        return to_route('books.edit', $book);
    }

    public function publicShow(Book $book, Request $request): Response
    {
        $isAdmin = $request->user()->isAdmin();
        $userBookState = $request->user()->bookStates()
            ->where('book_id', $book->id)
            ->first(['saved_at', 'read_at']);
        $book->load([
            'author:id,name',
            'publisher:id,publisher_name',
            'genres:id,genre_name',
            'reviews' => fn ($query) => $query
                ->select(['id', 'user_id', 'stars', 'comment', 'reviewable_id', 'reviewable_type', 'created_at'])
                ->with('user:id,name')
                ->latest()
                ->limit(10),
        ]);

        return Inertia::render('books/show', [
            'book' => [
                'id' => $book->id,
                'title' => $book->title,
                'isbn' => $book->isbn,
                'description' => $book->description,
                'image' => $book->image
                    ? (filter_var($book->image, FILTER_VALIDATE_URL)
                        ? $book->image
                        : Storage::disk('public')->url($book->image))
                    : null,
                'author' => $book->author?->name ?? $book->author_name,
                'authorId' => $book->author?->id,
                'publisher' => $book->publisher?->publisher_name,
                'publisherId' => $book->publisher?->id,
                'genres' => $book->genres->map(fn ($genre) => [
                    'id' => $genre->id,
                    'name' => $genre->genre_name,
                ])->values(),
                'reviews' => $book->reviews->map(fn ($review) => [
                    'id' => $review->id,
                    'stars' => $review->stars,
                    'reviewer' => $review->user?->name,
                    'comment' => $review->comment,
                    'createdAt' => $review->created_at?->toDateString(),
                ])->values(),
                'averageRating' => $book->reviews->isNotEmpty()
                    ? round($book->reviews->avg('stars'), 1)
                    : null,
                'reviewCount' => $book->reviews->count(),
                'ownerId' => $book->owner_id,
            ],
            'isAdmin' => $isAdmin,
            'isSaved' => $userBookState?->saved_at !== null,
            'isRead' => $userBookState?->read_at !== null,
            'editUrl' => $isAdmin ? route('books.edit', $book) : null,
            'ownerEditUrl' => $book->owner_id === $request->user()->id ? route('my-books.edit', $book) : null,
            'isOwner' => $book->owner_id === $request->user()->id,
        ]);
    }

    public function read(Book $book, Request $request): Response
    {
        $openedAt = now();
        $state = $request->user()->bookStates()->firstOrCreate(
            ['book_id' => $book->id],
            ['first_opened_at' => $openedAt],
        );
        $state->increment('read_count', 1, [
            'first_opened_at' => $state->first_opened_at ?? $openedAt,
            'last_opened_at' => $openedAt,
        ]);
        $book->load('author:id,name');

        return Inertia::render('books/read', [
            'book' => [
                'id' => $book->id,
                'title' => $book->title,
                'author' => $book->author?->name ?? $book->author_name,
                'content' => $book->content,
            ],
            'isRead' => $state->read_at !== null,
            'isSaved' => $state->saved_at !== null,
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Book $book): Response
    {
        return Inertia::render('books/edit', [
            'book' => array_merge($book->toArray(), [
                'image' => $book->image
                    ? (filter_var($book->image, FILTER_VALIDATE_URL)
                        ? $book->image
                        : Storage::disk('public')->url($book->image))
                    : null,
            ]),
            'authors' => Author::query()->select(['id', 'name'])->orderBy('name')->get(),
            'publishers' => Publisher::query()->select(['id', 'publisher_name'])->orderBy('publisher_name')->get(),
            'genres' => Genre::query()->select(['id', 'genre_name'])->orderBy('genre_name')->get(),
            'selectedGenreIds' => $book->genres()->pluck('genres.id'),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(BookRequest $request, Book $book)
    {
        $data = $request->validated();
        $genreIds = $data['genres'] ?? null;
        unset($data['genres']);

        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('books', 'public');
        } elseif (filled($data['image_url'] ?? null)) {
            $data['image'] = $data['image_url'];
        } else {
            unset($data['image']);
        }
        unset($data['image_url']);

        DB::transaction(function () use ($book, $data, $genreIds) {
            $book->update($data);
            if ($genreIds !== null) {
                $book->genres()->sync($genreIds);
            }
        });

        return to_route('books.index');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Book $book)
    {
        DB::transaction(function () use ($book) {
            $book->reviews()->delete();
            $book->genres()->detach();
            $book->delete();
        });

        return to_route('books.index');
    }
}

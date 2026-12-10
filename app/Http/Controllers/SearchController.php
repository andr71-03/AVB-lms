<?php

namespace App\Http\Controllers;

use App\Models\Author;
use App\Models\AuthorProfile;
use App\Models\Book;
use App\Models\Genre;
use App\Models\Publisher;
use App\Models\Review;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class SearchController extends Controller
{
    public function suggestions(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'q' => ['required', 'string', 'max:120'],
        ]);
        $query = trim($validated['q']);
        $keywords = preg_split('/\s+/u', $query, -1, PREG_SPLIT_NO_EMPTY) ?: [];

        if (mb_strlen($query) < 2 || $keywords === []) {
            return response()->json(['suggestions' => []]);
        }

        $isAdmin = $request->user()->isAdmin();
        $suggestions = $this->suggestionsFor(
            collect(),
            Book::query()->with(['author:id,name', 'publisher:id,publisher_name', 'genres:id,genre_name']),
            $keywords,
            ['title', 'isbn', 'description', 'author_name'],
            [
                'author' => 'name',
                'publisher' => 'publisher_name',
                'genres' => 'genre_name',
            ],
            fn (Book $book) => $this->suggestion(
                'Book',
                $book->title,
                collect([
                    ($book->author?->name ?? $book->author_name) ? 'Author: '.($book->author?->name ?? $book->author_name) : null,
                    $book->publisher?->publisher_name ? 'Publisher: '.$book->publisher->publisher_name : null,
                ])->filter()->implode(' · '),
                $isAdmin ? route('books.edit', $book) : route('catalog.books.show', $book),
            ),
            $query,
        );

        if ($isAdmin) {
            $suggestions = $this->suggestionsFor(
                $suggestions,
                Author::query()->with('publisher:id,publisher_name'),
                $keywords,
                ['name'],
                [],
                fn (Author $author) => $this->suggestion(
                    'Author',
                    $author->name,
                    $author->publisher?->publisher_name ? 'Publisher: '.$author->publisher->publisher_name : null,
                    route('authors.edit', $author),
                ),
                $query,
            );
            $suggestions = $this->suggestionsFor(
                $suggestions,
                Publisher::query(),
                $keywords,
                ['publisher_name'],
                [],
                fn (Publisher $publisher) => $this->suggestion(
                    'Publisher',
                    $publisher->publisher_name,
                    null,
                    route('publishers.edit', $publisher),
                ),
                $query,
            );
            $suggestions = $this->suggestionsFor(
                $suggestions,
                Genre::query(),
                $keywords,
                ['genre_name'],
                [],
                fn (Genre $genre) => $this->suggestion(
                    'Genre',
                    $genre->genre_name,
                    null,
                    route('genres.edit', $genre),
                ),
                $query,
            );
            $suggestions = $this->suggestionsFor(
                $suggestions,
                Review::query()->with('reviewable'),
                $keywords,
                ['comment'],
                [],
                fn (Review $review) => $this->suggestion(
                    'Review',
                    data_get($review->reviewable, 'title') ?? "Review #{$review->id}",
                    collect([
                        'Rating: '.$review->stars.'/5',
                        $review->comment ? Str::limit($review->comment, 120) : null,
                    ])->filter()->implode(' · '),
                    route('reviews.edit', $review),
                ),
                $query,
            );
            $suggestions = $this->suggestionsFor(
                $suggestions,
                AuthorProfile::query()->with('author:id,name'),
                $keywords,
                ['bio'],
                ['author' => 'name'],
                fn (AuthorProfile $profile) => $this->suggestion(
                    'Author profile',
                    $profile->author?->name ?? 'Author profile',
                    $profile->bio ? Str::limit($profile->bio, 120) : null,
                    route('authorprofiles.edit', $profile),
                ),
                $query,
            );
        }

        return response()->json(['suggestions' => $suggestions->values()]);
    }

    public function __invoke(Request $request): Response
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:120'],
            'genre' => ['nullable', 'integer', 'exists:genres,id'],
        ]);
        $query = trim($validated['q'] ?? '');
        $selectedGenre = isset($validated['genre']) ? (int) $validated['genre'] : null;
        $keywords = preg_split('/\s+/u', $query, -1, PREG_SPLIT_NO_EMPTY) ?: [];
        $isAdmin = $request->user()->isAdmin();
        $results = collect();
        $genres = Genre::query()->orderBy('genre_name')->get(['id', 'genre_name']);
        $browseBooks = collect();

        $browseBooks = Book::query()
            ->with(['author:id,name', 'publisher:id,publisher_name', 'genres:id,genre_name'])
            ->when($selectedGenre, fn (Builder $books) => $books->whereHas(
                'genres',
                fn (Builder $matches) => $matches->whereKey($selectedGenre),
            ))
            ->latest()
            ->take(18)
            ->get([
                'id',
                'author_id',
                'author_name',
                'publisher_id',
                'title',
                'isbn',
                'description',
                'image',
            ])->map(fn (Book $book) => [
                'id' => $book->id,
                'title' => $book->title,
                'author' => $book->author?->name ?? $book->author_name,
                'publisher' => $book->publisher?->publisher_name,
                'genres' => $book->genres->pluck('genre_name')->values(),
                'isbn' => $book->isbn,
                'description' => $book->description ? Str::limit($book->description, 220) : null,
                'image' => $book->image
                    ? (filter_var($book->image, FILTER_VALIDATE_URL)
                        ? $book->image
                        : Storage::disk('public')->url($book->image))
                    : null,
                'href' => $isAdmin ? route('books.edit', $book) : route('catalog.books.show', $book),
            ]);

        if ($keywords !== []) {
            $booksQuery = $this->applySearch(
                Book::query()->with(['author:id,name', 'publisher:id,publisher_name', 'genres:id,genre_name']),
                $keywords,
                ['title', 'isbn', 'description', 'author_name'],
                [
                    'author' => 'name',
                    'publisher' => 'publisher_name',
                    'genres' => 'genre_name',
                ],
            );
            if ($selectedGenre) {
                $booksQuery->whereHas('genres', fn (Builder $matches) => $matches->whereKey($selectedGenre));
            }
            $books = $booksQuery->get();

            $results = $books->map(fn (Book $book) => $this->result(
                'Book',
                $book->title,
                collect([
                    ($book->author?->name ?? $book->author_name) ? 'Author: '.($book->author?->name ?? $book->author_name) : null,
                    $book->publisher?->publisher_name ? 'Publisher: '.$book->publisher->publisher_name : null,
                    $book->genres->isNotEmpty() ? 'Genres: '.$book->genres->pluck('genre_name')->implode(', ') : null,
                    $book->isbn ? 'ISBN: '.$book->isbn : null,
                    $book->description ? Str::limit($book->description, 180) : null,
                ])->filter()->implode(' · '),
                $isAdmin ? route('books.edit', $book) : route('catalog.books.show', $book),
            ));

            if ($isAdmin) {
                $results = $results->merge($this->applySearch(
                    Author::query()->with('publisher:id,publisher_name'),
                    $keywords,
                    ['name'],
                )->get()->map(fn (Author $author) => $this->result(
                    'Author',
                    $author->name,
                    $author->publisher?->publisher_name ? 'Publisher: '.$author->publisher->publisher_name : null,
                    route('authors.edit', $author),
                )));

                $results = $results->merge($this->applySearch(
                    AuthorProfile::query()->with('author:id,name'),
                    $keywords,
                    ['bio'],
                    ['author' => 'name'],
                )->get()->map(fn (AuthorProfile $profile) => $this->result(
                    'Author profile',
                    $profile->author?->name ?? 'Author profile',
                    $profile->bio ? Str::limit($profile->bio, 180) : null,
                    route('authorprofiles.edit', $profile),
                )));

                $results = $results->merge($this->applySearch(
                    Publisher::query(),
                    $keywords,
                    ['publisher_name'],
                )->get()->map(fn (Publisher $publisher) => $this->result(
                    'Publisher',
                    $publisher->publisher_name,
                    null,
                    route('publishers.edit', $publisher),
                )));

                $results = $results->merge($this->applySearch(
                    Genre::query(),
                    $keywords,
                    ['genre_name'],
                )->get()->map(fn (Genre $genre) => $this->result(
                    'Genre',
                    $genre->genre_name,
                    null,
                    route('genres.edit', $genre),
                )));


                $results = $results->merge($this->applySearch(
                    Review::query()->with(['reviewable', 'user:id,name']),
                    $keywords,
                    ['comment'],
                )->get()->map(function (Review $review) {
                    $reviewable = $review->reviewable;
                    $title = data_get($reviewable, 'title') ?? 'Review';

                    return $this->result(
                        'Review',
                        $title,
                        collect([
                            'Rating: '.$review->stars.'/5',
                            $review->user?->name ? 'Reviewer: '.$review->user->name : null,
                            $review->comment ? Str::limit($review->comment, 180) : null,
                        ])->filter()->implode(' · '),
                        route('reviews.edit', $review),
                    );
                }));
            }
        }

        return Inertia::render('search/index', [
            'query' => $query,
            'results' => $results->values(),
            'isAdmin' => $isAdmin,
            'genres' => $genres,
            'selectedGenre' => $selectedGenre,
            'browseBooks' => $browseBooks,
        ]);
    }

    /**
     * Require each keyword to match at least one of the searchable fields.
     *
     * @param  array<int, string>  $keywords
     * @param  array<int, string>  $columns
     * @param  array<string, string>  $relations
     */
    private function applySearch(Builder $query, array $keywords, array $columns, array $relations = []): Builder
    {
        foreach ($keywords as $keyword) {
            $pattern = '%'.mb_strtolower($keyword).'%';

            $query->where(function (Builder $matches) use ($columns, $relations, $pattern) {
                foreach ($columns as $column) {
                    $matches->orWhereRaw("LOWER({$column}) LIKE ?", [$pattern]);
                }

                foreach ($relations as $relation => $column) {
                    $matches->orWhereHas($relation, function (Builder $related) use ($column, $pattern) {
                        $related->whereRaw("LOWER({$column}) LIKE ?", [$pattern]);
                    });
                }
            });
        }

        return $query;
    }

    /**
     * @param  Collection<int, array{type: string, title: string, details: ?string, href: string}>  $suggestions
     * @param  array<int, string>  $keywords
     * @param  array<int, string>  $columns
     * @param  array<string, string>  $relations
     * @return Collection<int, array{type: string, title: string, details: ?string, href: string}>
     */
    private function suggestionsFor(
        Collection $suggestions,
        Builder $queryBuilder,
        array $keywords,
        array $columns,
        array $relations,
        callable $format,
        string $query,
    ): Collection {
        $remaining = 8 - $suggestions->count();

        if ($remaining <= 0) {
            return $suggestions;
        }

        return $suggestions->merge(
            $this->applySearch($queryBuilder, $keywords, $columns, $relations)
                ->when(
                    $columns === ['title', 'isbn', 'description'],
                    fn (Builder $books) => $books->orderByRaw('CASE WHEN LOWER(title) LIKE ? THEN 0 ELSE 1 END', [mb_strtolower($query).'%']),
                )
                ->orderBy($columns[0])
                ->limit($remaining)
                ->get()
                ->map($format),
        );
    }

    /**
     * @return array{type: string, title: string, details: ?string, href: string}
     */
    private function suggestion(string $type, string $title, ?string $details, string $href): array
    {
        return [
            'type' => $type,
            'title' => $title,
            'details' => $details,
            'href' => $href,
        ];
    }

    /**
     * @return array{type: string, title: string, details: ?string, href: ?string}
     */
    private function result(string $type, string $title, ?string $details, ?string $href = null): array
    {
        return [
            'type' => $type,
            'title' => $title,
            'details' => $details,
            'href' => $href,
        ];
    }
}

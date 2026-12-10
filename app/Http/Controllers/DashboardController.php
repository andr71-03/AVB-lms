<?php

namespace App\Http\Controllers;

use App\Models\Author;
use App\Models\AuthorProfile;
use App\Models\Book;
use App\Models\Genre;
use App\Models\Publisher;
use App\Models\Review;
use App\Models\User;
use App\Models\UserActivity;
use App\Models\UserBookState;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response|RedirectResponse
    {
        if (! $request->user()->isAdmin()) {
            $libraryBooks = fn () => Book::query()
                ->with(['author:id,name', 'genres:id,genre_name'])
                ->withCount('reviews')
                ->withAvg('reviews', 'stars')
                ->withSum('userBookStates', 'read_count');
            $recommendedBooks = $this->homeBookCards(
                $libraryBooks()
                    ->whereHas('reviews')
                    ->orderByDesc('reviews_avg_stars')
                    ->orderByDesc('reviews_count')
                    ->latest()
                    ->take(6),
            );

            if ($recommendedBooks === []) {
                $recommendedBooks = $this->homeBookCards($libraryBooks()->latest()->take(6));
            }

            return Inertia::render('user-home', [
                'userName' => $request->user()->name,
                'stats' => [
                    'books' => Book::query()->count(),
                    'reviews' => Review::query()->where('reviewable_type', Book::class)->count(),
                    'genres' => Genre::query()->count(),
                ],
                'recommendedBooks' => $recommendedBooks,
                'popularBooks' => $this->homeBookCards(
                    $libraryBooks()
                        ->orderByDesc(
                            UserBookState::query()
                                ->selectRaw('COALESCE(SUM(read_count), 0)')
                                ->whereColumn('book_id', 'books.id'),
                        )
                        ->orderByDesc('reviews_count')
                        ->orderByDesc('reviews_avg_stars')
                        ->latest()
                        ->take(6),
                ),
                'newArrivals' => $this->homeBookCards(
                    $libraryBooks()
                        ->latest()
                        ->take(6),
                ),
            ]);
        }

        return Inertia::render('dashboard', [
            'cards' => [
                [
                    'title' => 'Books',
                    'description' => 'Manage all books in your library.',
                    'href' => route('books.index'),
                    'icon' => '📚',
                    'count' => Book::query()->count(),
                    'countLabel' => 'Total books',
                    'items' => Book::query()
                        ->with('author:id,name')
                        ->latest()
                        ->take(3)
                        ->get(['id', 'author_id', 'title'])
                        ->map(fn (Book $book) => [
                            'label' => $book->title,
                            'detail' => $book->author?->name,
                            'href' => route('catalog.books.show', $book),
                        ]),
                ],
                [
                    'title' => 'Authors',
                    'description' => 'View and manage authors.',
                    'href' => route('authors.index'),
                    'icon' => '✍️',
                    'count' => Author::query()->count(),
                    'countLabel' => 'Total authors',
                    'items' => Author::query()
                        ->latest()
                        ->take(3)
                        ->get(['id', 'name'])
                        ->map(fn (Author $author) => [
                            'label' => $author->name,
                            'detail' => null,
                            'href' => route('authors.show', $author),
                        ]),
                ],
                [
                    'title' => 'Publishers',
                    'description' => 'Manage your book publishers.',
                    'href' => route('publishers.index'),
                    'icon' => '🏢',
                    'count' => Publisher::query()->count(),
                    'countLabel' => 'Total publishers',
                    'items' => Publisher::query()
                        ->latest()
                        ->take(3)
                        ->get(['id', 'publisher_name'])
                        ->map(fn (Publisher $publisher) => [
                            'label' => $publisher->publisher_name,
                            'detail' => null,
                            'href' => route('publishers.show', $publisher),
                        ]),
                ],
                [
                    'title' => 'Author Profiles',
                    'description' => 'Manage author biographies.',
                    'href' => route('authorprofiles.index'),
                    'icon' => '👤',
                    'count' => AuthorProfile::query()->count(),
                    'countLabel' => 'Total author profiles',
                    'items' => AuthorProfile::query()
                        ->with('author:id,name')
                        ->latest()
                        ->take(3)
                        ->get(['id', 'author_id', 'bio'])
                        ->map(fn (AuthorProfile $profile) => [
                            'label' => $profile->author?->name ?? 'Unknown author',
                            'detail' => $profile->bio,
                            'href' => route('authorprofiles.show', $profile),
                        ]),
                ],
                [
                    'title' => 'Reviews',
                    'description' => 'View and manage book reviews.',
                    'href' => route('reviews.index'),
                    'icon' => '⭐',
                    'count' => Review::query()->where('reviewable_type', Book::class)->count(),
                    'countLabel' => 'Total book reviews',
                    'items' => Review::query()
                        ->where('reviewable_type', Book::class)
                        ->with(['user:id,name', 'reviewable:id,title'])
                        ->latest()
                        ->take(3)
                        ->get(['id', 'user_id', 'reviewable_id', 'reviewable_type', 'stars'])
                        ->map(fn (Review $review) => [
                            'label' => $review->reviewable?->title ?? 'Unknown book',
                            'detail' => "{$review->stars}/5 · ".($review->user?->name ?? 'Unknown user'),
                            'href' => route('reviews.show', $review),
                        ]),
                ],
                [
                    'title' => 'Genres',
                    'description' => 'Organize books with genre labels.',
                    'href' => route('genres.index'),
                    'icon' => '🏷️',
                    'count' => Genre::query()->count(),
                    'countLabel' => 'Total genres',
                    'items' => Genre::query()
                        ->withCount('books')
                        ->latest()
                        ->take(3)
                        ->get(['id', 'genre_name'])
                        ->map(fn (Genre $genre) => [
                            'label' => $genre->genre_name,
                            'detail' => $genre->books_count.' '.($genre->books_count === 1 ? 'book' : 'books'),
                            'href' => route('genres.show', $genre),
                        ]),
                ],
                [
                    'title' => 'My uploads',
                    'description' => 'Manage books you have shared with the library.',
                    'href' => route('my-books.index'),
                    'icon' => '⬆️',
                    'count' => $request->user()->uploadedBooks()->count(),
                    'countLabel' => 'Books uploaded',
                    'items' => $request->user()->uploadedBooks()
                        ->latest()
                        ->take(1)
                        ->get(['id', 'title'])
                        ->map(fn (Book $book) => [
                            'label' => $book->title,
                            'detail' => null,
                            'href' => route('catalog.books.show', $book),
                        ]),
                ],
                [
                    'title' => 'My reviews',
                    'description' => 'Keep track of reviews you have written.',
                    'href' => route('my-reviews.index'),
                    'icon' => '⭐',
                    'count' => $request->user()->reviews()->where('reviewable_type', Book::class)->count(),
                    'countLabel' => 'Reviews written',
                    'items' => $request->user()->reviews()
                        ->where('reviewable_type', Book::class)
                        ->with('reviewable:id,title')
                        ->latest()
                        ->take(1)
                        ->get(['id', 'reviewable_id', 'reviewable_type', 'stars'])
                        ->map(fn (Review $review) => [
                            'label' => $review->reviewable?->title ?? 'Unknown book',
                            'detail' => "{$review->stars}/5",
                            'href' => route('my-reviews.index'),
                        ]),
                ],
                [
                    'title' => 'User access',
                    'description' => 'Manage user roles and account access.',
                    'href' => route('admin.users.index'),
                    'icon' => '👥',
                    'count' => User::query()->count(),
                    'countLabel' => 'Total users',
                    'items' => User::query()
                        ->latest()
                        ->take(3)
                        ->get(['id', 'name', 'email'])
                        ->map(fn ($user) => [
                            'label' => $user->name,
                            'detail' => $user->email,
                            'href' => route('admin.users.index', ['search' => $user->email]),
                        ]),
                ],
                [
                    'title' => 'Notifications',
                    'description' => 'Review updates about your library activity.',
                    'href' => route('notifications.index'),
                    'icon' => '🔔',
                    'count' => $request->user()->unreadNotifications()->count(),
                    'countLabel' => 'Unread notifications',
                    'items' => $request->user()->notifications()
                        ->latest()
                        ->take(1)
                        ->get(['id', 'data'])
                        ->map(fn ($notification) => [
                            'label' => $notification->data['title'] ?? 'Library update',
                            'detail' => null,
                            'href' => route('notifications.index'),
                        ]),
                ],
                [
                    'title' => 'User activity',
                    'description' => 'Review recent account and library changes.',
                    'href' => route('admin.activities.index'),
                    'icon' => '🕒',
                    'count' => UserActivity::query()->count(),
                    'countLabel' => 'Recorded events',
                    'items' => UserActivity::query()
                        ->latest()
                        ->take(1)
                        ->get(['id', 'description'])
                        ->map(fn (UserActivity $activity) => [
                            'label' => $activity->description,
                            'detail' => null,
                            'href' => route('admin.activities.index'),
                        ]),
                ],
            ],
        ]);
    }

    /**
     * @return array<int, array{
     *     id: int,
     *     title: string,
     *     author: ?string,
     *     genres: array<int, string>,
     *     image: ?string,
     *     rating: ?float,
     *     reviewCount: int,
     *     readCount: int,
     *     href: string
     * }>
     */
    private function homeBookCards(Builder $query): array
    {
        return $query->get(['id', 'title', 'author_id', 'author_name', 'image'])
            ->map(fn (Book $book) => [
                'id' => $book->id,
                'title' => $book->title,
                'author' => $book->author?->name ?? $book->author_name,
                'genres' => $book->genres->pluck('genre_name')->values()->all(),
                'image' => $book->image
                    ? (filter_var($book->image, FILTER_VALIDATE_URL)
                        ? $book->image
                        : Storage::disk('public')->url($book->image))
                    : null,
                'rating' => $book->reviews_avg_stars !== null ? round((float) $book->reviews_avg_stars, 1) : null,
                'reviewCount' => $book->reviews_count,
                'readCount' => (int) ($book->user_book_states_sum_read_count ?? 0),
                'href' => route('catalog.books.show', $book, absolute: false),
            ])
            ->all();
    }
}

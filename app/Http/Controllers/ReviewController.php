<?php

namespace App\Http\Controllers;

use App\Http\Requests\Review\ReviewRequest;
use App\Models\Book;
use App\Models\Review;
use App\Models\User;
use App\Notifications\LibraryActivityNotification;
use App\Services\UserActivityLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReviewController extends Controller
{
    public function mine(Request $request): Response
    {
        $reviews = $request->user()->reviews()
            ->where('reviewable_type', Book::class)
            ->with('reviewable')
            ->latest()
            ->paginate(10)
            ->through(fn (Review $review) => [
                'id' => $review->id,
                'stars' => $review->stars,
                'comment' => $review->comment,
                'createdAt' => $review->created_at?->toISOString(),
                'updatedAt' => $review->updated_at?->toISOString(),
                'book' => $review->reviewable instanceof Book
                    ? ['id' => $review->reviewable->id, 'title' => $review->reviewable->title]
                    : null,
            ]);

        return Inertia::render('reviews/mine', [
            'reviews' => $reviews,
        ]);
    }

    public function editMine(Request $request, Review $review): Response
    {
        $this->authorizeMine($request, $review);
        $review->load('reviewable');

        return Inertia::render('reviews/edit-mine', [
            'review' => [
                'id' => $review->id,
                'stars' => $review->stars,
                'comment' => $review->comment,
                'book' => $review->reviewable instanceof Book
                    ? ['id' => $review->reviewable->id, 'title' => $review->reviewable->title]
                    : null,
            ],
        ]);
    }

    public function updateMine(Request $request, Review $review, UserActivityLogger $activityLogger): RedirectResponse
    {
        $this->authorizeMine($request, $review);
        $validated = $request->validate([
            'stars' => ['required', 'integer', 'between:1,5'],
            'comment' => ['nullable', 'string', 'max:5000'],
        ]);

        $review->update([
            'stars' => $validated['stars'],
            'comment' => $validated['comment'] ?? null,
        ]);

        $bookTitle = data_get($review->reviewable, 'title') ?? 'a book';
        $activityLogger->record(
            $request->user(),
            'review.updated',
            "{$request->user()->name} updated their review for \"{$bookTitle}\".",
            $review,
        );

        return to_route('my-reviews.index')->with('success', 'Your review was updated.');
    }

    public function destroyMine(Request $request, Review $review, UserActivityLogger $activityLogger): RedirectResponse
    {
        $this->authorizeMine($request, $review);
        $bookTitle = data_get($review->reviewable, 'title') ?? 'a book';
        $activityLogger->record(
            $request->user(),
            'review.deleted',
            "{$request->user()->name} deleted their review for \"{$bookTitle}\".",
            $review,
        );
        $review->delete();

        return to_route('my-reviews.index')->with('success', 'Your review was deleted.');
    }

    public function index(Request $request): Response
    {
        $search = $request->input('search');

        $reviews = Review::query()
            ->where('reviewable_type', Book::class)
            ->with([
                'user:id,name',
                'reviewable:id,title',
            ])
            ->when(is_string($search) && $search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('comment', 'like', "%{$search}%")
                        ->orWhereHas('user', function ($query) use ($search) {
                            $query->where('name', 'like', "%{$search}%");
                        })
                        ->orWhereHasMorph('reviewable', [Book::class], function ($query) use ($search) {
                            $query->where('title', 'like', "%{$search}%");
                        });

                    if (is_numeric($search)) {
                        $query->orWhere('id', (int) $search);
                    }
                });
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('reviews/index', [
            'reviews' => $reviews,
            'filters' => [
                'search' => is_string($search) ? $search : '',
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('reviews/create', [
            'users' => User::query()->select(['id', 'name'])->orderBy('name')->get(),
            'books' => Book::query()->select(['id', 'title'])->orderBy('title')->get(),
        ]);
    }

    public function store(ReviewRequest $request, UserActivityLogger $activityLogger)
    {
        $data = $request->validated();
        $book = Book::findOrFail($data['book_id']);

        $review = $book->reviews()->create([
            'user_id' => $data['user_id'],
            'stars' => $data['stars'],
            'comment' => $data['comment'] ?? null,
        ]);

        $actor = $request->user();
        $activityLogger->record($actor, 'review.created', "{$actor->name} added a review for \"{$book->title}\".", $review);
        $this->notifyBookOwner($book, $actor, $review);

        return to_route('reviews.index');
    }

    public function storeFromReader(Request $request, Book $book, UserActivityLogger $activityLogger): RedirectResponse
    {
        $data = $request->validate([
            'stars' => ['required', 'integer', 'between:1,5'],
            'comment' => ['nullable', 'string', 'max:5000'],
        ]);
        $actor = $request->user();

        if ($book->owner_id === $actor->id) {
            return back()->withErrors(['review' => 'You cannot review your own uploaded book.']);
        }

        $review = $book->reviews()->create([
            'user_id' => $actor->id,
            'stars' => $data['stars'],
            'comment' => $data['comment'] ?? null,
        ]);

        $activityLogger->record($actor, 'review.created', "{$actor->name} reviewed \"{$book->title}\".", $review);
        $this->notifyBookOwner($book, $actor, $review);

        return to_route('catalog.books.show', $book)->with('success', 'Your review was added.');
    }

    public function show(Review $review)
    {
        $review->load(['user:id,name', 'reviewable']);
        $reviewable = $review->reviewable;

        $reviewableTitle = match (true) {
            $reviewable instanceof Book => $reviewable->title,
            default => null,
        };
        $reviewableHref = match (true) {
            $reviewable instanceof Book => route('catalog.books.show', $reviewable, absolute: false),
            default => null,
        };

        return Inertia::render('reviews/show', [
            'review' => [
                'id' => $review->id,
                'reviewer' => $review->user?->name,
                'stars' => $review->stars,
                'comment' => $review->comment,
                'reviewable' => $reviewableTitle
                    ? class_basename($reviewable).' — '.$reviewableTitle
                    : 'Unavailable',
                'reviewableHref' => $reviewableHref,
            ],
        ]);
    }

    public function edit(Review $review): Response
    {
        return Inertia::render('reviews/edit', [
            'review' => $review,
            'users' => User::query()->select(['id', 'name'])->orderBy('name')->get(),
            'books' => Book::query()->select(['id', 'title'])->orderBy('title')->get(),
        ]);
    }

    public function update(ReviewRequest $request, Review $review, UserActivityLogger $activityLogger)
    {
        $data = $request->validated();
        $book = Book::findOrFail($data['book_id']);

        $review->user_id = $data['user_id'];
        $review->stars = $data['stars'];
        $review->comment = $data['comment'] ?? null;
        $review->reviewable_type = Book::class;
        $review->reviewable_id = $book->id;
        $review->save();

        $actor = $request->user();
        $activityLogger->record($actor, 'review.updated', "{$actor->name} updated a review for \"{$book->title}\".", $review);

        return to_route('reviews.index');
    }

    public function destroy(Request $request, Review $review, UserActivityLogger $activityLogger)
    {
        $title = data_get($review->reviewable, 'title') ?? 'a book';
        $actor = $request->user();
        $activityLogger->record($actor, 'review.deleted', "{$actor->name} deleted a review for \"{$title}\".", $review);
        $review->delete();

        return to_route('reviews.index');
    }

    private function notifyBookOwner(Book $book, User $actor, Review $review): void
    {
        $owner = $book->owner;

        if ($owner && $owner->id !== $actor->id) {
            $owner->notify(new LibraryActivityNotification(
                'New book review',
                "{$actor->name} left a review for \"{$book->title}\".",
                route('catalog.books.show', $book, absolute: false),
            ));
        }
    }

    private function authorizeMine(Request $request, Review $review): void
    {
        abort_unless(
            $review->user_id === $request->user()->id
                && $review->reviewable_type === Book::class,
            404,
        );
    }
}

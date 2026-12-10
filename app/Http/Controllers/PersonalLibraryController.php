<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\User;
use App\Models\UserBookState;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class PersonalLibraryController extends Controller
{
    public function index(Request $request): Response
    {
        $books = $this->bookStates($request->user())
            ->whereNotNull('saved_at')
            ->latest('saved_at')
            ->paginate(12)
            ->through(fn (UserBookState $state) => $this->bookEntry($state));

        return Inertia::render('library/index', ['books' => $books]);
    }

    public function history(Request $request): Response
    {
        $history = $this->bookStates($request->user())
            ->where(fn (Builder $states) => $states
                ->whereNotNull('first_opened_at')
                ->orWhereNotNull('read_at'))
            ->orderByRaw('CASE WHEN read_at IS NOT NULL AND (last_opened_at IS NULL OR read_at > last_opened_at) THEN read_at ELSE last_opened_at END DESC')
            ->paginate(12)
            ->through(fn (UserBookState $state) => $this->bookEntry($state));

        return Inertia::render('reading-history/index', ['books' => $history]);
    }

    public function store(Request $request, Book $book): RedirectResponse
    {
        $state = $request->user()->bookStates()->firstOrCreate(['book_id' => $book->id]);

        if ($state->saved_at === null) {
            $state->saved_at = now();
            $state->save();
        }

        return back()->with('success', 'Book added to your library.');
    }

    public function destroy(Request $request, Book $book): RedirectResponse
    {
        $state = $request->user()->bookStates()->where('book_id', $book->id)->firstOrFail();
        $state->saved_at = null;
        $state->save();
        $this->deleteIfEmpty($state);

        return back()->with('success', 'Book removed from your library.');
    }

    public function updateReadStatus(Request $request, Book $book): RedirectResponse
    {
        $validated = $request->validate([
            'read' => ['required', 'boolean'],
        ]);
        $state = $request->user()->bookStates()->firstOrCreate(['book_id' => $book->id]);
        $state->read_at = $validated['read'] ? now() : null;
        $state->save();
        $this->deleteIfEmpty($state);

        return back()->with('success', $validated['read'] ? 'Book marked as read.' : 'Book marked as unread.');
    }

    private function bookStates(User $user): HasMany
    {
        return $user->bookStates()->with([
            'book' => fn (BelongsTo $books) => $books
                ->with(['author:id,name', 'genres:id,genre_name'])
                ->withCount('reviews')
                ->withAvg('reviews', 'stars'),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function bookEntry(UserBookState $state): array
    {
        /** @var Book $book */
        $book = $state->book;

        return [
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
            'isSaved' => $state->saved_at !== null,
            'savedAt' => $state->saved_at?->toISOString(),
            'isRead' => $state->read_at !== null,
            'readAt' => $state->read_at?->toISOString(),
            'firstOpenedAt' => $state->first_opened_at?->toISOString(),
            'lastOpenedAt' => $state->last_opened_at?->toISOString(),
            'readCount' => $state->read_count,
        ];
    }

    private function deleteIfEmpty(UserBookState $state): void
    {
        if (
            $state->saved_at === null
            && $state->first_opened_at === null
            && $state->read_at === null
            && $state->read_count === 0
        ) {
            $state->delete();
        }
    }
}

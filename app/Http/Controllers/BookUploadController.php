<?php

namespace App\Http\Controllers;

use App\Exceptions\PdfTextExtractionException;
use App\Models\Author;
use App\Models\Book;
use App\Models\Genre;
use App\Models\Publisher;
use App\Notifications\LibraryActivityNotification;
use App\Services\PdfTextExtractor;
use App\Services\UserActivityLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class BookUploadController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('books/uploads/index', [
            'books' => $request->user()->uploadedBooks()
                ->select(['id', 'publisher_id', 'title', 'author_name', 'description', 'image', 'created_at'])
                ->with(['publisher:id,publisher_name', 'genres:id,genre_name'])
                ->latest()
                ->paginate(10)
                ->through(fn (Book $book) => [
                    'id' => $book->id,
                    'title' => $book->title,
                    'author_name' => $book->author_name,
                    'publisher_name' => $book->publisher?->publisher_name,
                    'genres' => $book->genres->pluck('genre_name')->values(),
                    'description' => $book->description,
                    'image' => $book->image
                        ? (filter_var($book->image, FILTER_VALIDATE_URL)
                            ? $book->image
                            : Storage::disk('public')->url($book->image))
                        : null,
                    'created_at' => $book->created_at,
                ])
                ->withQueryString(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('books/uploads/create', [
            'genres' => Genre::query()->orderBy('genre_name')->get(['id', 'genre_name']),
        ]);
    }

    public function edit(Request $request, Book $book): Response
    {
        abort_unless($book->owner_id === $request->user()->id, 403);
        $book->loadMissing(['publisher:id,publisher_name', 'genres:id,genre_name']);

        return Inertia::render('books/uploads/edit', [
            'book' => [
                'id' => $book->id,
                'title' => $book->title,
                'description' => $book->description,
                'content' => $book->content,
                'publisher_name' => $book->publisher?->publisher_name,
                'genre_ids' => $book->genres->pluck('id')->values(),
                'image' => $book->image
                    ? (filter_var($book->image, FILTER_VALIDATE_URL)
                        ? $book->image
                        : Storage::disk('public')->url($book->image))
                    : null,
            ],
            'genres' => Genre::query()->orderBy('genre_name')->get(['id', 'genre_name']),
        ]);
    }

    public function store(Request $request, PdfTextExtractor $extractor, UserActivityLogger $activityLogger): RedirectResponse
    {
        $validated = $request->validate([
            'content_type' => ['required', 'in:pdf,text'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
            'publisher_name' => ['nullable', 'string', 'max:255'],
            'genres_present' => ['sometimes', 'accepted'],
            'genres' => ['sometimes', 'array'],
            'genres.*' => ['required', 'integer', 'distinct', 'exists:genres,id'],
            'image' => ['nullable', 'image', 'max:5120'],
            'image_url' => ['nullable', 'url:http,https', 'max:2048', function ($attribute, $value, $fail) use ($request) {
                if ($request->hasFile('image') && filled($value)) {
                    $fail('Choose either an uploaded cover image or an image URL, not both.');
                }
            }],
            'pdf' => ['exclude_unless:content_type,pdf', 'required', 'file', 'mimes:pdf', 'mimetypes:application/pdf', 'max:10240'],
            'content' => ['exclude_unless:content_type,text', 'required', 'string', 'max:100000'],
        ]);

        if ($validated['content_type'] === 'text') {
            $content = $this->formatPlainText($validated['content']);
        } else {
            $path = $validated['pdf']->getRealPath();

            if (! is_string($path)) {
                return back()->withErrors(['pdf' => 'The uploaded PDF could not be read. Please choose the file again.'])->withInput();
            }

            try {
                $content = $extractor->extract($path);
            } catch (PdfTextExtractionException $exception) {
                return back()->withErrors(['pdf' => $exception->getMessage()])->withInput();
            }
        }

        $user = $request->user();
        $genreIds = $validated['genres'] ?? [];
        $syncGenres = $request->boolean('genres_present');
        unset($validated['genres'], $validated['genres_present']);
        $image = $request->file('image')?->store('books', 'public')
            ?? ($validated['image_url'] ?? null);
        $book = DB::transaction(function () use ($validated, $content, $image, $user, $activityLogger, $genreIds, $syncGenres) {
            $slug = substr(Str::slug($validated['title']), 0, 240) ?: 'book';
            $publisherName = trim($validated['publisher_name'] ?? '');
            $publisherId = $publisherName === ''
                ? null
                : Publisher::query()->firstOrCreate(['publisher_name' => $publisherName])->id;
            $author = Author::query()->firstOrCreate(
                ['name' => $user->name],
                ['publisher_id' => $publisherId],
            );

            $book = Book::create([
                'owner_id' => $user->id,
                'author_id' => $author->id,
                'author_name' => $user->name,
                'publisher_id' => $publisherId,
                'title' => $validated['title'],
                'slug' => $slug.'-'.Str::lower(Str::random(8)),
                'isbn' => null,
                'description' => $validated['description'] ?? null,
                'content' => $content,
                'image' => $image,
            ]);

            if ($syncGenres) {
                $book->genres()->sync($genreIds);
            }

            $activityLogger->record(
                $user,
                'book.uploaded',
                "{$user->name} uploaded \"{$book->title}\".",
                $book,
            );
            $user->notify(new LibraryActivityNotification(
                'Book uploaded',
                "\"{$book->title}\" is now available in the library.",
                route('catalog.books.show', $book, absolute: false),
            ));

            return $book;
        });

        return to_route('my-books.index')->with('success', "\"{$book->title}\" is now available in the library.");
    }

    public function update(Request $request, Book $book): RedirectResponse
    {
        abort_unless($book->owner_id === $request->user()->id, 403);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
            'publisher_name' => ['nullable', 'string', 'max:255'],
            'genres_present' => ['sometimes', 'accepted'],
            'genres' => ['sometimes', 'array'],
            'genres.*' => ['required', 'integer', 'distinct', 'exists:genres,id'],
            'content' => ['required', 'string', 'max:10000000'],
            'image' => ['nullable', 'image', 'max:5120'],
            'image_url' => ['nullable', 'url:http,https', 'max:2048', function ($attribute, $value, $fail) use ($request) {
                if ($request->hasFile('image') && filled($value)) {
                    $fail('Choose either an uploaded cover image or an image URL, not both.');
                }
            }],
        ]);

        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')->store('books', 'public');
        } elseif (filled($validated['image_url'] ?? null)) {
            $validated['image'] = $validated['image_url'];
        } else {
            unset($validated['image']);
        }

        unset($validated['image_url']);

        $genreIds = $validated['genres'] ?? [];
        $syncGenres = $request->boolean('genres_present');
        unset($validated['genres'], $validated['genres_present']);

        DB::transaction(function () use ($book, $validated, $genreIds, $syncGenres) {
            if (array_key_exists('publisher_name', $validated)) {
                $publisherName = trim($validated['publisher_name'] ?? '');
                $validated['publisher_id'] = $publisherName === ''
                    ? null
                    : Publisher::query()->firstOrCreate(['publisher_name' => $publisherName])->id;
                unset($validated['publisher_name']);
            }

            $book->update($validated);

            if ($syncGenres) {
                $book->genres()->sync($genreIds);
            }
        });

        return to_route('my-books.index')->with('success', "\"{$book->title}\" was updated.");
    }

    private function formatPlainText(string $content): string
    {
        $text = str_replace(["\r\n", "\r"], "\n", trim($content));
        $paragraphs = preg_split('/\n[ \t]*\n+/u', $text, -1, PREG_SPLIT_NO_EMPTY) ?: [];
        $paragraphs = array_map(
            fn (string $paragraph) => preg_replace('/[ \t]*\n[ \t]*/u', ' ', trim($paragraph)) ?? trim($paragraph),
            $paragraphs,
        );

        return implode("\n\n", array_filter($paragraphs, fn (string $paragraph) => $paragraph !== ''));
    }
}

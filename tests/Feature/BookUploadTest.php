<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\Genre;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class BookUploadTest extends TestCase
{
    use RefreshDatabase;

    public function test_users_can_upload_text_based_pdfs_and_read_the_imported_content(): void
    {
        $owner = User::factory()->create();

        $this->actingAs($owner)
            ->post(route('my-books.store'), [
                'content_type' => 'pdf',
                'title' => 'Uploaded Story',
                'author_name' => 'This should not override the uploader',
                'description' => 'A test upload.',
                'pdf' => UploadedFile::fake()->createWithContent('uploaded-story.pdf', $this->pdfWithText('A test story.')),
            ])
            ->assertRedirect(route('my-books.index'));

        $book = Book::query()->where('title', 'Uploaded Story')->firstOrFail();
        $this->assertSame($owner->id, $book->owner_id);
        $this->assertNotNull($book->author_id);
        $this->assertSame($owner->name, $book->author?->name);
        $this->assertSame($owner->name, $book->author_name);
        $this->assertSame('A test upload.', $book->description);
        $this->assertStringContainsString('A test story.', $book->content);
        $this->assertDatabaseHas('user_activities', [
            'user_id' => $owner->id,
            'event' => 'book.uploaded',
        ]);
        $this->assertSame(1, $owner->notifications()->count());

        $this->actingAs(User::factory()->admin()->create())
            ->get(route('authors.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('authors.data.0.name', $owner->name)
                ->where('authors.data.0.books.0.title', 'Uploaded Story'));

        $this->actingAs(User::factory()->create())
            ->get(route('catalog.books.show', $book))
            ->assertInertia(fn (Assert $page) => $page
                ->component('books/show')
                ->where('book.description', 'A test upload.')
                ->where('book.publisher', null)
                ->missing('book.content'));

        $this->actingAs(User::factory()->create())
            ->get(route('catalog.books.read', $book))
            ->assertInertia(fn (Assert $page) => $page
                ->component('books/read')
                ->where('book.title', 'Uploaded Story')
                ->where('book.author', $owner->name)
                ->where('book.content', fn (string $content) => str_contains($content, 'A test story.')));
    }

    public function test_users_can_publish_structured_plain_text_with_their_name_as_author(): void
    {
        $owner = User::factory()->create(['name' => 'Morgan Reader']);

        $this->actingAs($owner)
            ->post(route('my-books.store'), [
                'content_type' => 'text',
                'title' => 'A Text Manuscript',
                'publisher_name' => 'Northstar Press',
                'content' => "First paragraph wraps\nonto another line.\r\n\r\nSecond paragraph starts here.",
            ])
            ->assertRedirect(route('my-books.index'));

        $book = Book::query()->where('title', 'A Text Manuscript')->firstOrFail();

        $this->assertSame('Morgan Reader', $book->author_name);
        $this->assertSame('Northstar Press', $book->publisher?->publisher_name);
        $this->assertSame("First paragraph wraps onto another line.\n\nSecond paragraph starts here.", $book->content);

        $this->actingAs(User::factory()->create())
            ->get(route('catalog.books.read', $book))
            ->assertInertia(fn (Assert $page) => $page
                ->where('book.author', 'Morgan Reader')
                ->where('book.content', "First paragraph wraps onto another line.\n\nSecond paragraph starts here."));

        $this->actingAs($owner)
            ->get(route('catalog.books.show', $book))
            ->assertInertia(fn (Assert $page) => $page
                ->where('book.publisher', 'Northstar Press'));
    }

    public function test_users_can_assign_update_and_clear_genres_on_uploaded_books(): void
    {
        $owner = User::factory()->create();
        $firstGenre = Genre::create(['genre_name' => 'Adventure']);
        $secondGenre = Genre::create(['genre_name' => 'Fantasy']);

        $this->actingAs($owner)
            ->get(route('my-books.create'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('books/uploads/create')
                ->has('genres', 2));

        $this->post(route('my-books.store'), [
            'content_type' => 'text',
            'title' => 'A Genre Story',
            'content' => 'A story with a genre.',
            'genres_present' => true,
            'genres' => [$firstGenre->id],
        ])->assertRedirect(route('my-books.index'));

        $book = Book::query()->where('title', 'A Genre Story')->firstOrFail();
        $this->assertSame([$firstGenre->id], $book->genres()->pluck('genres.id')->all());
        $this->get(route('my-books.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('books.data.0.genres.0', 'Adventure'));

        $this->get(route('my-books.edit', $book))
            ->assertInertia(fn (Assert $page) => $page
                ->component('books/uploads/edit')
                ->where('book.genre_ids', [$firstGenre->id])
                ->has('genres', 2));

        $this->patch(route('my-books.update', $book), [
            'title' => 'A Genre Story',
            'content' => 'Updated manuscript.',
            'genres_present' => true,
            'genres' => [$secondGenre->id],
        ])->assertRedirect(route('my-books.index'));
        $this->assertSame([$secondGenre->id], $book->fresh()->genres()->pluck('genres.id')->all());

        $this->patch(route('my-books.update', $book), [
            'title' => 'A Genre Story',
            'content' => 'Updated manuscript.',
            'genres_present' => true,
        ])->assertRedirect(route('my-books.index'));
        $this->assertSame([], $book->fresh()->genres()->pluck('genres.id')->all());
    }

    public function test_users_can_upload_a_cover_image_for_their_book(): void
    {
        Storage::fake('public');
        $owner = User::factory()->create();

        $this->actingAs($owner)
            ->post(route('my-books.store'), [
                'content_type' => 'text',
                'title' => 'A Book With a Cover',
                'content' => 'A story with its own cover.',
                'image' => UploadedFile::fake()->image('cover.jpg')->size(500),
            ])
            ->assertRedirect(route('my-books.index'));

        $book = Book::query()->where('title', 'A Book With a Cover')->firstOrFail();
        Storage::disk('public')->assertExists($book->image);

        $this->actingAs($owner)
            ->get(route('my-books.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('books.data.0.image', Storage::disk('public')->url($book->image)));

        $this->get(route('catalog.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('books.data.0.image', Storage::disk('public')->url($book->image)));
    }

    public function test_users_can_set_a_cover_image_url_for_their_book(): void
    {
        $owner = User::factory()->create();
        $coverUrl = 'https://covers.example.org/a-book.jpg';

        $this->actingAs($owner)
            ->post(route('my-books.store'), [
                'content_type' => 'text',
                'title' => 'A Book With a Cover URL',
                'content' => 'A story with a remote cover.',
                'image_url' => $coverUrl,
            ])
            ->assertRedirect(route('my-books.index'));

        $book = Book::query()->where('title', 'A Book With a Cover URL')->firstOrFail();
        $this->assertSame($coverUrl, $book->image);

        $this->actingAs($owner)
            ->get(route('my-books.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('books.data.0.image', $coverUrl));
    }

    public function test_users_cannot_submit_both_a_cover_file_and_url(): void
    {
        $this->actingAs(User::factory()->create())
            ->from(route('my-books.create'))
            ->post(route('my-books.store'), [
                'content_type' => 'text',
                'title' => 'Conflicting Cover Sources',
                'content' => 'A story.',
                'image' => UploadedFile::fake()->image('cover.jpg'),
                'image_url' => 'https://covers.example.org/cover.jpg',
            ])
            ->assertRedirect(route('my-books.create'))
            ->assertSessionHasErrors('image_url');

        $this->assertDatabaseMissing('books', ['title' => 'Conflicting Cover Sources']);
    }

    public function test_only_the_book_owner_can_edit_an_uploaded_book(): void
    {
        $owner = User::factory()->create();
        $book = Book::factory()->create([
            'owner_id' => $owner->id,
            'title' => 'Original title',
            'description' => 'Original description.',
            'content' => 'Original manuscript.',
        ]);

        $this->actingAs(User::factory()->create())
            ->get(route('my-books.edit', $book))
            ->assertForbidden();

        $this->actingAs($owner)
            ->get(route('my-books.edit', $book))
            ->assertInertia(fn (Assert $page) => $page
                ->component('books/uploads/edit')
                ->where('book.title', 'Original title')
                ->where('book.description', 'Original description.')
                ->where('book.content', 'Original manuscript.'));

        $this->get(route('catalog.books.show', $book))
            ->assertInertia(fn (Assert $page) => $page
                ->where('isOwner', true)
                ->where('ownerEditUrl', route('my-books.edit', $book)));

        $this->patch(route('my-books.update', $book), [
            'title' => 'Updated title',
            'description' => 'Updated description.',
            'publisher_name' => 'Updated Press',
            'content' => 'Updated manuscript.',
            'image_url' => 'https://covers.example.org/updated.jpg',
        ])->assertRedirect(route('my-books.index'));

        $this->assertDatabaseHas('books', [
            'id' => $book->id,
            'title' => 'Updated title',
            'description' => 'Updated description.',
            'content' => 'Updated manuscript.',
            'image' => 'https://covers.example.org/updated.jpg',
        ]);
        $this->assertSame('Updated Press', $book->fresh()->publisher?->publisher_name);

        $this->actingAs(User::factory()->create())
            ->patch(route('my-books.update', $book), [
                'title' => 'Unauthorized title',
                'content' => 'Unauthorized manuscript.',
            ])
            ->assertForbidden();
    }

    public function test_non_pdf_uploads_are_rejected(): void
    {
        $this->actingAs(User::factory()->create())
            ->from(route('my-books.create'))
            ->post(route('my-books.store'), [
                'content_type' => 'pdf',
                'title' => 'Not a PDF',
                'pdf' => UploadedFile::fake()->createWithContent('not-a-book.pdf', 'not a pdf'),
            ])
            ->assertRedirect(route('my-books.create'))
            ->assertSessionHasErrors('pdf');

        $this->assertDatabaseMissing('books', ['title' => 'Not a PDF']);
    }

    private function pdfWithText(string $text): string
    {
        $stream = "BT /F1 14 Tf 50 700 Td ({$text}) Tj ET\n";
        $objects = [
            '<< /Type /Catalog /Pages 2 0 R >>',
            '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
            '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
            '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
            '<< /Length '.strlen($stream)." >>\nstream\n{$stream}endstream",
        ];
        $pdf = "%PDF-1.4\n";
        $offsets = [0];

        foreach ($objects as $index => $object) {
            $offsets[] = strlen($pdf);
            $pdf .= ($index + 1)." 0 obj\n{$object}\nendobj\n";
        }

        $xrefOffset = strlen($pdf);
        $pdf .= "xref\n0 ".(count($objects) + 1)."\n0000000000 65535 f \n";

        foreach (array_slice($offsets, 1) as $offset) {
            $pdf .= sprintf("%010d 00000 n \n", $offset);
        }

        return $pdf."trailer\n<< /Size ".(count($objects) + 1)." /Root 1 0 R >>\nstartxref\n{$xrefOffset}\n%%EOF\n";
    }
}

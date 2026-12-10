<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PersonalLibraryTest extends TestCase
{
    use RefreshDatabase;

    public function test_reading_saving_and_read_status_are_private_and_persisted(): void
    {
        $reader = User::factory()->create();
        $otherReader = User::factory()->create();
        $book = Book::factory()->create(['title' => 'A Reader Favorite']);

        $this->actingAs($reader)
            ->get(route('catalog.books.show', $book))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('isSaved', false)
                ->where('isRead', false));

        $this->put(route('library.books.store', $book))
            ->assertRedirect();
        $this->get(route('library.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('library/index')
                ->has('books.data', 1)
                ->where('books.data.0.id', $book->id)
                ->where('books.data.0.isSaved', true));

        $this->patch(route('book-reading-status.update', $book), ['read' => true])
            ->assertRedirect();
        $this->get(route('catalog.books.show', $book))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('isSaved', true)
                ->where('isRead', true));

        $this->get(route('catalog.books.read', $book))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('books/read')
                ->where('isRead', true)
                ->where('isSaved', true));
        $this->get(route('catalog.books.read', $book));

        $this->get(route('reading-history.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('reading-history/index')
                ->has('books.data', 1)
                ->where('books.data.0.id', $book->id)
                ->where('books.data.0.isRead', true)
                ->where('books.data.0.readCount', 2));
        $this->assertDatabaseHas('user_book_states', [
            'user_id' => $reader->id,
            'book_id' => $book->id,
            'read_count' => 2,
        ]);

        $this->delete(route('library.books.destroy', $book))
            ->assertRedirect();
        $this->get(route('library.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->has('books.data', 0));
        $this->get(route('reading-history.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('books.data', 1)
                ->where('books.data.0.isSaved', false));

        $this->actingAs($otherReader)
            ->get(route('catalog.books.show', $book))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('isSaved', false)
                ->where('isRead', false));
        $this->get(route('library.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->has('books.data', 0));
        $this->get(route('reading-history.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->has('books.data', 0));
    }
}

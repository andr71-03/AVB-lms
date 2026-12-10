<?php

namespace Tests\Feature;

use App\Models\Author;
use App\Models\Book;
use App\Models\Genre;
use App\Models\Publisher;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SearchTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_login_when_searching(): void
    {
        $this->get(route('search.index', ['q' => 'astronomy']))
            ->assertRedirect(route('login'));

        $user = User::factory()->create();

        $this->post(route('login'), [
            'email' => $user->email,
            'password' => 'password',
        ])->assertRedirect(route('search.index', ['q' => 'astronomy']));
    }

    public function test_customers_cannot_access_search_pages(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('search.index', ['q' => 'avery']))
            ->assertForbidden();
    }

    public function test_customers_can_browse_the_catalog_without_search(): void
    {
        $publisher = Publisher::factory()->create();
        $author = Author::factory()->create(['publisher_id' => $publisher->id]);
        $book = Book::factory()->create([
            'author_id' => $author->id,
            'publisher_id' => $publisher->id,
            'title' => 'The Night Sky',
        ]);
        $genre = Genre::create(['genre_name' => 'Astronomy']);
        $book->genres()->attach($genre);

        $this->actingAs(User::factory()->create())
            ->get(route('catalog.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('catalog/index')
                ->where('books.data.0.title', 'The Night Sky')
                ->where('books.data.0.genres.0', 'Astronomy')
                ->where('books.data.0.isSaved', false)
                ->where('books.data.0.isRead', false));
    }

    public function test_administrators_can_search_other_library_records_and_open_management_pages(): void
    {
        $publisher = Publisher::factory()->create(['publisher_name' => 'Northstar Press']);
        $author = Author::factory()->create([
            'name' => 'Avery Writer',
            'publisher_id' => $publisher->id,
        ]);
        Book::factory()->create([
            'author_id' => $author->id,
            'publisher_id' => $publisher->id,
            'title' => 'The Night Sky',
        ]);

        $this->actingAs(User::factory()->admin()->create())
            ->get(route('search.index', ['q' => 'avery']))
            ->assertInertia(fn (Assert $page) => $page
                ->component('search/index')
                ->where('isAdmin', true)
                ->has('results', 2)
                ->where('results.0.type', 'Book')
                ->where('results.0.href', route('books.edit', Book::first()))
                ->where('results.1.type', 'Author')
                ->where('results.1.href', route('authors.edit', $author)));
    }

    public function test_customers_can_view_book_details_and_reviews_without_admin_access(): void
    {
        $publisher = Publisher::factory()->create(['publisher_name' => 'Northstar Press']);
        $author = Author::factory()->create([
            'name' => 'Avery Writer',
            'publisher_id' => $publisher->id,
        ]);
        $book = Book::factory()->create([
            'author_id' => $author->id,
            'publisher_id' => $publisher->id,
            'title' => 'The Night Sky',
            'description' => 'An introduction to astronomy.',
            'image' => null,
        ]);
        $reviewer = User::factory()->create(['email' => 'private@example.com']);
        $book->reviews()->create([
            'user_id' => $reviewer->id,
            'stars' => 5,
            'comment' => 'A wonderful guide.',
        ]);

        $this->actingAs(User::factory()->create())
            ->get(route('catalog.books.show', $book))
            ->assertInertia(fn (Assert $page) => $page
                ->component('books/show')
                ->where('isAdmin', false)
                ->where('editUrl', null)
                ->where('book.title', 'The Night Sky')
                ->missing('book.price')
                ->where('book.author', 'Avery Writer')
                ->where('book.publisher', 'Northstar Press')
                ->where('book.averageRating', 5)
                ->where('book.reviewCount', 1)
                ->where('book.reviews.0.comment', 'A wonderful guide.')
                ->missing('book.reviews.0.user'));

        $this->get(route('books.edit', $book))->assertForbidden();
    }

    public function test_administrators_can_view_book_details_with_an_edit_link(): void
    {
        $book = Book::factory()->create();

        $this->actingAs(User::factory()->admin()->create())
            ->get(route('catalog.books.show', $book))
            ->assertInertia(fn (Assert $page) => $page
                ->component('books/show')
                ->where('isAdmin', true)
                ->where('editUrl', route('books.edit', $book)));
    }

    public function test_customers_can_read_book_content(): void
    {
        $book = Book::factory()->create([
            'title' => 'The Night Sky',
            'content' => "Chapter One\nA clear night revealed the constellations.",
        ]);

        $this->actingAs(User::factory()->create())
            ->get(route('catalog.books.read', $book))
            ->assertInertia(fn (Assert $page) => $page
                ->component('books/read')
                ->where('book.title', 'The Night Sky')
                ->where('book.content', "Chapter One\nA clear night revealed the constellations.")
                ->where('book.author', $book->author->name));
    }

    public function test_books_cannot_be_created_without_content(): void
    {
        $publisher = Publisher::factory()->create();
        $author = Author::factory()->create(['publisher_id' => $publisher->id]);

        $this->actingAs(User::factory()->admin()->create())
            ->post(route('books.store'), [
                'author_id' => $author->id,
                'publisher_id' => $publisher->id,
                'title' => 'A Book Without Content',
                'slug' => 'a-book-without-content',
                'isbn' => '9781234567890',
                'description' => 'A description.',
            ])
            ->assertSessionHasErrors('content');

        $this->assertDatabaseMissing('books', ['slug' => 'a-book-without-content']);
    }

    public function test_customers_cannot_open_admin_management_routes(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('authors.index'))
            ->assertForbidden();

        $this->actingAs(User::factory()->admin()->create())
            ->get(route('authors.index'))
            ->assertOk();
    }
}

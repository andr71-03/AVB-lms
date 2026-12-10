<?php

namespace Tests\Feature;

use App\Models\Author;
use App\Models\Book;
use App\Models\Genre;
use App\Models\Publisher;
use App\Models\Review;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LibraryResourceCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_library_resource_pages_support_create_update_and_delete_actions(): void
    {
        $this->actingAs(User::factory()->admin()->create());

        foreach ([
            'publishers', 'authors', 'authorprofiles', 'books', 'reviews',
            'genres',
        ] as $resource) {
            $this->get(route($resource.'.create'))->assertOk();
        }

        $this->post(route('publishers.store'), ['publisher_name' => 'Northstar Press'])
            ->assertRedirect(route('publishers.index'));
        $publisher = Publisher::where('publisher_name', 'Northstar Press')->firstOrFail();
        $this->get(route('publishers.show', $publisher))
            ->assertInertia(fn (Assert $page) => $page
                ->component('publishers/show')
                ->where('publisher.name', 'Northstar Press'));
        $this->get(route('publishers.index'))->assertOk();
        $this->get(route('publishers.edit', $publisher))->assertOk();

        $this->put(route('publishers.update', $publisher), ['publisher_name' => 'Northstar Books'])
            ->assertRedirect(route('publishers.index'));
        $publisher->refresh();
        $this->assertSame('Northstar Books', $publisher->publisher_name);

        $this->post(route('authors.store'), [
            'name' => 'Avery Writer',
            'publisher_id' => $publisher->id,
        ])->assertRedirect(route('authors.index'));
        $author = Author::where('name', 'Avery Writer')->firstOrFail();
        $this->get(route('authors.show', $author))
            ->assertInertia(fn (Assert $page) => $page
                ->component('authors/show')
                ->where('author.name', 'Avery Writer'));
        $this->get(route('authors.index'))->assertOk();
        $this->get(route('authors.edit', $author))->assertOk();

        $this->post(route('authorprofiles.store'), [
            'author_id' => $author->id,
            'bio' => 'A test biography.',
        ])->assertRedirect(route('authorprofiles.index'));
        $profile = $author->profile()->firstOrFail();
        $this->get(route('authorprofiles.show', $profile))
            ->assertInertia(fn (Assert $page) => $page
                ->component('authorprofiles/show')
                ->where('authorProfile.authorName', 'Avery Writer')
                ->where('authorProfile.authorId', $author->id));
        $this->get(route('authorprofiles.index'))->assertOk();
        $this->get(route('authorprofiles.edit', $profile))->assertOk();

        $this->put(route('authorprofiles.update', $profile), [
            'author_id' => $author->id,
            'bio' => 'An updated biography.',
        ])->assertRedirect(route('authorprofiles.index'));
        $this->assertSame('An updated biography.', $profile->fresh()->bio);

        $firstGenre = Genre::create(['genre_name' => 'Adventure']);
        $secondGenre = Genre::create(['genre_name' => 'Fantasy']);

        $this->post(route('books.store'), [
            'author_id' => $author->id,
            'publisher_id' => $publisher->id,
            'title' => 'A Test Book',
            'slug' => 'a-test-book',
            'isbn' => '9781234567890',
            'description' => 'A book for the resource CRUD test.',
            'content' => 'The first page of the test book.',
            'genres' => [$firstGenre->id, $secondGenre->id],
        ])->assertRedirect(route('books.index'));
        $book = Book::where('slug', 'a-test-book')->firstOrFail();
        $this->get(route('authors.show', $author))
            ->assertInertia(fn (Assert $page) => $page
                ->where('author.publisher.id', $publisher->id)
                ->where('author.profileId', $profile->id)
                ->where('author.books.0.id', $book->id));
        $this->get(route('publishers.show', $publisher))
            ->assertInertia(fn (Assert $page) => $page
                ->where('publisher.authors.0.id', $author->id)
                ->where('publisher.books.0.id', $book->id));
        $this->delete(route('authorprofiles.destroy', $profile))
            ->assertRedirect(route('authorprofiles.index'));
        $this->assertSame('The first page of the test book.', $book->content);
        $this->assertEqualsCanonicalizing(
            [$firstGenre->id, $secondGenre->id],
            $book->genres()->pluck('genres.id')->all(),
        );
        $this->get(route('books.index'))->assertOk();
        $this->get(route('books.edit', $book))->assertOk();

        $this->put(route('books.update', $book), [
            'author_id' => $author->id,
            'publisher_id' => $publisher->id,
            'title' => 'An Updated Test Book',
            'slug' => 'https://example.com/books/an-updated-test-book',
            'isbn' => '9781234567890',
            'description' => 'Updated test description.',
            'content' => 'The updated book content.',
            'image_url' => 'https://covers.example.org/admin-book.jpg',
            'genres' => [$secondGenre->id],
        ])->assertRedirect(route('books.index'));
        $book->refresh();
        $this->assertSame('An Updated Test Book', $book->title);
        $this->assertSame('The updated book content.', $book->content);
        $this->assertSame('an-updated-test-book', $book->slug);
        $this->assertSame('https://covers.example.org/admin-book.jpg', $book->image);
        $this->assertSame([$secondGenre->id], $book->genres()->pluck('genres.id')->all());

        $this->post(route('genres.store'), ['genre_name' => 'Test Genre'])->assertRedirect(route('genres.index'));
        $genre = Genre::where('genre_name', 'Test Genre')->firstOrFail();
        $this->get(route('genres.show', $genre))
            ->assertInertia(fn (Assert $page) => $page
                ->component('genres/show')
                ->where('genre.name', 'Test Genre'));
        $this->get(route('genres.index'))->assertOk();
        $this->get(route('genres.edit', $genre))->assertOk();
        $this->put(route('genres.update', $genre), ['genre_name' => 'Updated Test Genre'])
            ->assertRedirect(route('genres.index'));
        $genre->refresh();

        $this->put(route('genres.books.update', $genre), [
            'book_ids' => [$book->id],
        ])->assertRedirect(route('genres.index'));
        $this->assertEqualsCanonicalizing(
            [$secondGenre->id, $genre->id],
            $book->genres()->pluck('genres.id')->all(),
        );
        $this->get(route('genres.index'))->assertInertia(fn (Assert $page) => $page
            ->component('genres/index')
            ->has('genres', 3)
            ->has('allBooks', 1)
            ->where('genres.0.books.0.title', 'An Updated Test Book'));
        $this->get(route('genres.show', $genre))
            ->assertInertia(fn (Assert $page) => $page
                ->where('genre.books.0.id', $book->id));
        $this->put(route('genres.books.update', $genre), [
            'book_ids' => [],
        ])->assertRedirect(route('genres.index'));
        $this->assertEqualsCanonicalizing(
            [$secondGenre->id],
            $book->fresh()->genres()->pluck('genres.id')->all(),
        );
        $this->get('/bookgenre')->assertNotFound();
        $this->delete(route('genres.destroy', $genre))->assertRedirect(route('genres.index'));

        $user = User::firstOrFail();
        $this->post(route('reviews.store'), [
            'user_id' => $user->id,
            'book_id' => $book->id,
            'stars' => 4,
            'comment' => 'A good book.',
        ])->assertRedirect(route('reviews.index'));
        $review = Review::where('reviewable_id', $book->id)->firstOrFail();
        $updatedReviewer = User::factory()->create();
        $this->get(route('reviews.show', $review))
            ->assertInertia(fn (Assert $page) => $page
                ->component('reviews/show')
                ->where('review.stars', 4)
                ->where('review.reviewableHref', route('catalog.books.show', $book, absolute: false)));
        $this->get(route('reviews.index'))->assertOk();
        $this->get(route('reviews.edit', $review))->assertOk();

        $this->put(route('reviews.update', $review), [
            'user_id' => $updatedReviewer->id,
            'book_id' => $book->id,
            'stars' => 5,
            'comment' => 'An excellent book.',
        ])->assertRedirect(route('reviews.index'));
        $this->assertSame(5, $review->fresh()->stars);
        $this->assertSame($updatedReviewer->id, $review->fresh()->user_id);
        $this->assertSame('An excellent book.', $review->fresh()->comment);
        $this->delete(route('reviews.destroy', $review))
            ->assertRedirect(route('reviews.index'));

        $this->delete(route('books.destroy', $book))
            ->assertRedirect(route('books.index'));
        $this->delete(route('authors.destroy', $author))
            ->assertRedirect(route('authors.index'));
        $this->delete(route('publishers.destroy', $publisher))
            ->assertRedirect(route('publishers.index'));
    }

    public function test_author_and_author_profile_lists_are_paginated_by_ten(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        Author::factory()->count(11)->create()->each(
            fn (Author $author) => $author->profile()->create(['bio' => 'Biography']),
        );

        $this->get(route('authors.index'))->assertInertia(fn (Assert $page) => $page
            ->where('authors.per_page', 10)
            ->has('authors.data', 10));

        $this->get(route('authorprofiles.index'))->assertInertia(fn (Assert $page) => $page
            ->where('authorProfiles.per_page', 10)
            ->has('authorProfiles.data', 10));
    }

    public function test_inventory_resources_are_no_longer_available(): void
    {
        $this->actingAs(User::factory()->admin()->create());

        foreach (['products', 'managers', 'warehouses', 'suppliers'] as $path) {
            $this->get('/'.$path)->assertNotFound();
        }
    }
}

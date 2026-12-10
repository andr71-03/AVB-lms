<?php

namespace Tests\Feature;

use App\Models\Author;
use App\Models\AuthorProfile;
use App\Models\Book;
use App\Models\Genre;
use App\Models\Publisher;
use App\Models\Review;
use App\Models\User;
use App\Models\UserActivity;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $this->get('/dashboard')->assertRedirect('/login');
    }

    public function test_administrators_can_visit_the_dashboard()
    {
        $admin = User::factory()->admin()->create();
        $this->actingAs($admin);

        $this->get('/dashboard')->assertOk();
    }

    public function test_customers_can_visit_their_library_homepage()
    {
        $reader = User::factory()->create(['name' => 'Reader']);
        $topRated = Book::factory()->create(['title' => 'Top rated book']);
        $mostReviewed = Book::factory()->create(['title' => 'Community favorite']);
        Review::factory()->create([
            'reviewable_type' => Book::class,
            'reviewable_id' => $topRated->id,
            'stars' => 5,
        ]);
        Review::factory()->count(3)->create([
            'reviewable_type' => Book::class,
            'reviewable_id' => $mostReviewed->id,
            'stars' => 4,
        ]);

        $this->actingAs($reader)->get('/dashboard')->assertInertia(fn (Assert $page) => $page
            ->component('user-home')
            ->where('userName', 'Reader')
            ->where('stats.books', 2)
            ->where('stats.reviews', 4)
            ->where('recommendedBooks.0.title', 'Top rated book')
            ->where('popularBooks.0.title', 'Community favorite')
            ->has('newArrivals', 2));
    }

    public function test_customer_popular_books_are_ranked_by_reader_opens(): void
    {
        $reader = User::factory()->create();
        $bookWithManyReviews = Book::factory()->create(['title' => 'Most reviewed']);
        $mostRead = Book::factory()->create(['title' => 'Most read']);
        Review::factory()->count(5)->create([
            'reviewable_type' => Book::class,
            'reviewable_id' => $bookWithManyReviews->id,
            'stars' => 5,
        ]);
        $reader->bookStates()->create([
            'book_id' => $mostRead->id,
            'read_count' => 7,
            'first_opened_at' => now()->subDays(2),
            'last_opened_at' => now(),
        ]);

        $this->actingAs($reader)
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('popularBooks.0.title', 'Most read')
                ->where('popularBooks.0.readCount', 7));
    }

    public function test_dashboard_displays_the_latest_library_records_in_each_card()
    {
        $admin = User::factory()->admin()->create();
        $this->actingAs($admin);

        $publisher = Publisher::factory()->create(['publisher_name' => 'Current Publisher']);
        $author = Author::factory()->create([
            'name' => 'Current Author',
            'publisher_id' => $publisher->id,
        ]);
        $book = Book::factory()->create([
            'author_id' => $author->id,
            'publisher_id' => $publisher->id,
            'owner_id' => $admin->id,
            'title' => 'Current Book',
        ]);
        AuthorProfile::factory()->create([
            'author_id' => $author->id,
            'bio' => 'Current author biography',
        ]);
        Review::factory()->create([
            'reviewable_type' => Book::class,
            'reviewable_id' => $book->id,
        ]);
        $genre = Genre::create(['genre_name' => 'Current Genre']);
        $book->genres()->attach($genre->id);
        UserActivity::create([
            'user_id' => $admin->id,
            'event' => 'book.created',
            'description' => 'Current Book added.',
        ]);
        $this->get('/dashboard')->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->has('cards', 11)
            ->where('cards.0.count', 1)
            ->where('cards.0.countLabel', 'Total books')
            ->where('cards.1.count', 1)
            ->where('cards.1.countLabel', 'Total authors')
            ->where('cards.2.count', 1)
            ->where('cards.2.countLabel', 'Total publishers')
            ->where('cards.3.count', 1)
            ->where('cards.3.countLabel', 'Total author profiles')
            ->where('cards.4.count', 1)
            ->where('cards.4.countLabel', 'Total book reviews')
            ->where('cards.5.count', 1)
            ->where('cards.5.countLabel', 'Total genres')
            ->where('cards.0.items.0.label', 'Current Book')
            ->where('cards.1.items.0.label', 'Current Author')
            ->where('cards.2.items.0.label', 'Current Publisher')
            ->where('cards.3.items.0.label', 'Current Author')
            ->where('cards.4.items.0.label', 'Current Book')
            ->where('cards.5.items.0.label', 'Current Genre')
            ->where('cards.6.count', 1)
            ->where('cards.6.countLabel', 'Books uploaded')
            ->where('cards.7.countLabel', 'Reviews written')
            ->where('cards.8.count', 2)
            ->where('cards.8.countLabel', 'Total users')
            ->where('cards.9.countLabel', 'Unread notifications')
            ->where('cards.10.count', 1)
            ->where('cards.10.countLabel', 'Recorded events')
            ->where('cards.0.items.0.href', route('catalog.books.show', $book))
            ->where('cards.1.items.0.href', route('authors.show', $author))
            ->where('cards.2.items.0.href', route('publishers.show', $publisher))
            ->where('cards.3.items.0.href', route('authorprofiles.show', $author->profile))
            ->where('cards.4.items.0.href', route('reviews.show', Review::firstOrFail()))
            ->where('cards.5.items.0.href', route('genres.show', $genre))
            ->where('cards.6.items.0.href', route('catalog.books.show', $book))
            ->where('cards.8.href', route('admin.users.index'))
            ->where('cards.9.href', route('notifications.index'))
            ->where('cards.10.href', route('admin.activities.index')));
    }
}

<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\User;
use App\Models\UserActivity;
use App\Notifications\LibraryActivityNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class UserActivityTest extends TestCase
{
    use RefreshDatabase;

    public function test_notification_page_keeps_the_shared_header_notification_data(): void
    {
        $user = User::factory()->create();
        $user->notify(new LibraryActivityNotification('Book uploaded', 'Your book is available.', '/search'));

        $this->actingAs($user)
            ->get(route('notifications.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('notifications/index')
                ->has('notificationList.data', 1)
                ->where('notifications.unreadCount', 1)
                ->has('notifications.items', 1));
    }

    public function test_notification_links_from_absolute_urls_redirect_to_the_same_site(): void
    {
        $user = User::factory()->create();
        $user->notify(new LibraryActivityNotification('Library update', 'Browse books.', route('catalog.index')));
        $notification = $user->notifications()->firstOrFail();

        $this->actingAs($user)
            ->get(route('notifications.open', $notification->id))
            ->assertRedirect(route('catalog.index'));

        $this->assertNotNull($notification->fresh()->read_at);
    }

    public function test_notification_links_cannot_redirect_to_an_external_site(): void
    {
        $user = User::factory()->create();
        $user->notify(new LibraryActivityNotification('Library update', 'Open an external link.', 'https://example.com/'));
        $notification = $user->notifications()->firstOrFail();

        $this->actingAs($user)
            ->get(route('notifications.open', $notification->id))
            ->assertNotFound();

        $this->assertNull($notification->fresh()->read_at);
    }

    public function test_users_can_view_only_their_own_book_reviews(): void
    {
        $reader = User::factory()->create();
        $otherReader = User::factory()->create();
        $reviewedBook = Book::factory()->create(['title' => 'My reviewed book']);
        $otherBook = Book::factory()->create(['title' => "Someone else's reviewed book"]);

        $reviewedBook->reviews()->create([
            'user_id' => $reader->id,
            'stars' => 4,
            'comment' => 'A thoughtful story.',
        ]);
        $otherBook->reviews()->create([
            'user_id' => $otherReader->id,
            'stars' => 5,
            'comment' => "Another reader's review.",
        ]);

        $this->actingAs($reader)
            ->get(route('my-reviews.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('reviews/mine')
                ->has('reviews.data', 1)
                ->where('reviews.data.0.book.title', 'My reviewed book')
                ->where('reviews.data.0.stars', 4)
                ->where('reviews.data.0.comment', 'A thoughtful story.'));
    }

    public function test_users_can_edit_and_delete_only_their_own_book_reviews(): void
    {
        $reader = User::factory()->create();
        $otherReader = User::factory()->create();
        $book = Book::factory()->create();
        $ownReview = $book->reviews()->create([
            'user_id' => $reader->id,
            'stars' => 3,
            'comment' => 'An older comment.',
        ]);
        $otherReview = $book->reviews()->create([
            'user_id' => $otherReader->id,
            'stars' => 5,
            'comment' => 'Someone else wrote this.',
        ]);

        $this->actingAs($reader)
            ->get(route('my-reviews.edit', $ownReview))
            ->assertInertia(fn (Assert $page) => $page
                ->component('reviews/edit-mine')
                ->where('review.book.id', $book->id));

        $this->patch(route('my-reviews.update', $ownReview), [
            'stars' => 4,
            'comment' => 'My updated comment.',
        ])->assertRedirect(route('my-reviews.index'));

        $this->assertSame(4, $ownReview->fresh()->stars);
        $this->assertSame('My updated comment.', $ownReview->fresh()->comment);

        $this->patch(route('my-reviews.update', $otherReview), [
            'stars' => 1,
            'comment' => 'Changed by another user.',
        ])->assertNotFound();
        $this->delete(route('my-reviews.destroy', $otherReview))->assertNotFound();
        $this->assertSame('Someone else wrote this.', $otherReview->fresh()->comment);

        $this->delete(route('my-reviews.destroy', $ownReview))
            ->assertRedirect(route('my-reviews.index'));
        $this->assertDatabaseMissing('reviews', ['id' => $ownReview->id]);
    }

    public function test_a_review_notifies_the_book_owner_and_is_logged_for_admins(): void
    {
        $owner = User::factory()->create();
        $reviewer = User::factory()->create();
        $book = Book::factory()->create([
            'owner_id' => $owner->id,
            'title' => 'Shared Book',
        ]);

        $this->actingAs($reviewer)
            ->post(route('catalog.books.reviews.store', $book), [
                'stars' => 5,
                'comment' => 'A great read.',
            ])
            ->assertRedirect(route('catalog.books.show', $book));

        $this->assertSame(1, $owner->unreadNotifications()->count());
        $this->assertDatabaseHas('user_activities', [
            'user_id' => $reviewer->id,
            'event' => 'review.created',
        ]);

        $notification = $owner->notifications()->firstOrFail();
        $this->actingAs($owner)
            ->get(route('notifications.open', $notification->id))
            ->assertRedirect(route('catalog.books.show', $book));
        $this->assertNotNull($notification->fresh()->read_at);

        $admin = User::factory()->admin()->create();
        $this->actingAs($admin)
            ->get(route('admin.activities.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/activities/index')
                ->where('activities.data.0.event', 'review.created')
                ->where('activities.data.0.user.name', $reviewer->name));

        $this->actingAs(User::factory()->create())
            ->get(route('admin.activities.index'))
            ->assertForbidden();
    }

    public function test_users_cannot_review_their_own_uploaded_books(): void
    {
        $owner = User::factory()->create();
        $book = Book::factory()->create(['owner_id' => $owner->id]);

        $this->actingAs($owner)
            ->post(route('catalog.books.reviews.store', $book), ['stars' => 5])
            ->assertSessionHasErrors('review');

        $this->assertSame(0, $book->reviews()->count());
        $this->assertSame(0, UserActivity::query()->count());
    }
}

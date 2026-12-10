<?php

namespace Tests\Feature;

use App\Models\Book;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Tests\TestCase;

class DatabaseSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_running_the_database_seeder_preserves_existing_books_without_adding_demo_data(): void
    {
        $book = Book::factory()->create(['title' => 'Starla']);

        Artisan::call('db:seed', ['--force' => true]);

        $this->assertSame(1, Book::query()->count());
        $this->assertSame('Starla', $book->fresh()->title);
    }
}

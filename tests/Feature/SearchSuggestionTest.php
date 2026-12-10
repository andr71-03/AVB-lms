<?php

namespace Tests\Feature;

use App\Models\Author;
use App\Models\Publisher;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SearchSuggestionTest extends TestCase
{
    use RefreshDatabase;

    public function test_customers_cannot_access_search_suggestions(): void
    {
        $this->actingAs(User::factory()->create())
            ->getJson(route('search.suggestions', ['q' => 'avery']))
            ->assertForbidden();
    }

    public function test_admin_suggestions_include_other_library_records(): void
    {
        $publisher = Publisher::factory()->create();
        $author = Author::factory()->create([
            'name' => 'Avery Writer',
            'publisher_id' => $publisher->id,
        ]);

        $this->actingAs(User::factory()->admin()->create())
            ->getJson(route('search.suggestions', ['q' => 'avery']))
            ->assertOk()
            ->assertJsonPath('suggestions.0.type', 'Author')
            ->assertJsonPath('suggestions.0.href', route('authors.edit', $author));
    }

    public function test_suggestions_require_authentication_and_at_least_two_characters(): void
    {
        $this->get(route('search.suggestions', ['q' => 'bo']))
            ->assertRedirect(route('login'));

        $this->actingAs(User::factory()->admin()->create())
            ->getJson(route('search.suggestions', ['q' => 'b']))
            ->assertOk()
            ->assertExactJson(['suggestions' => []]);
    }
}

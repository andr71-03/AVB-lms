<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_administrators_sign_in_through_the_shared_login_screen(): void
    {
        $this->get('/admin/login')->assertNotFound();
        $this->post('/admin/login')->assertNotFound();

        $admin = User::factory()->admin()->create();

        $this->post(route('login'), [
            'email' => $admin->email,
            'password' => 'password',
        ])
            ->assertRedirect(route('dashboard'));

        $this->assertAuthenticatedAs($admin);
    }

    public function test_admin_can_promote_customers_but_never_exceed_three_administrators(): void
    {
        $admin = User::factory()->admin()->create();
        $promotedUser = User::factory()->create();
        $secondPromotedUser = User::factory()->create();
        $fourthUser = User::factory()->create();

        $this->actingAs($admin)
            ->get(route('admin.users.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/users/index')
                ->where('adminCount', 1)
                ->where('adminLimit', 3));

        $this->patch(route('admin.users.update-role', $promotedUser), ['role' => User::ROLE_ADMIN])
            ->assertRedirect();
        $this->patch(route('admin.users.update-role', $secondPromotedUser), ['role' => User::ROLE_ADMIN])
            ->assertRedirect();
        $this->assertSame(3, User::query()->where('role', User::ROLE_ADMIN)->count());

        $this->from(route('admin.users.index'))
            ->patch(route('admin.users.update-role', $fourthUser), ['role' => User::ROLE_ADMIN])
            ->assertRedirect(route('admin.users.index'))
            ->assertSessionHasErrors('role');

        $this->assertSame(User::ROLE_CUSTOMER, $fourthUser->fresh()->role);
    }

    public function test_admins_cannot_remove_their_own_access_or_demote_the_last_admin(): void
    {
        $admin = User::factory()->admin()->create();
        $secondAdmin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->patch(route('admin.users.update-role', $admin), ['role' => User::ROLE_CUSTOMER])
            ->assertSessionHasErrors('role');

        $this->actingAs($secondAdmin)
            ->patch(route('admin.users.update-role', $admin), ['role' => User::ROLE_CUSTOMER])
            ->assertRedirect();

        $this->assertSame(User::ROLE_ADMIN, $secondAdmin->fresh()->role);

        $this->actingAs($secondAdmin)
            ->patch(route('admin.users.update-role', $secondAdmin), ['role' => User::ROLE_CUSTOMER])
            ->assertSessionHasErrors('role');
    }

    public function test_initial_administrator_can_be_bootstrapped_from_an_existing_account(): void
    {
        $customer = User::factory()->create();

        $this->assertSame(0, User::query()->where('role', User::ROLE_ADMIN)->count());
        $this->assertSame(0, Artisan::call('app:assign-admin', ['email' => $customer->email]));
        $this->assertSame(User::ROLE_ADMIN, $customer->fresh()->role);
    }

    public function test_initial_administrator_can_be_created_when_the_user_table_is_empty(): void
    {
        $password = 'SecureBootstrapPassword123!';

        $this->artisan('app:create-admin')
            ->expectsQuestion('Name', 'Initial Administrator')
            ->expectsQuestion('Email address', 'admin@example.com')
            ->expectsQuestion('Password', $password)
            ->expectsQuestion('Confirm password', $password)
            ->assertExitCode(0);

        $admin = User::query()->where('email', 'admin@example.com')->firstOrFail();

        $this->assertSame(User::ROLE_ADMIN, $admin->role);
        $this->assertTrue(Hash::check($password, $admin->password));
        $this->assertDatabaseHas('user_activities', [
            'user_id' => $admin->id,
            'event' => 'user.admin_bootstrapped',
        ]);
    }

    public function test_customers_cannot_access_administrator_user_management(): void
    {
        $customer = User::factory()->create();
        $target = User::factory()->create();

        $this->actingAs($customer)
            ->get(route('admin.users.index'))
            ->assertForbidden();

        $this->patch(route('admin.users.update-role', $target), ['role' => User::ROLE_ADMIN])
            ->assertForbidden();
        $this->assertSame(User::ROLE_CUSTOMER, $target->fresh()->role);

        $this->patch(route('profile.update'), [
            'name' => $customer->name,
            'email' => $customer->email,
            'role' => User::ROLE_ADMIN,
        ])->assertRedirect();
        $this->assertSame(User::ROLE_CUSTOMER, $customer->fresh()->role);
    }
}

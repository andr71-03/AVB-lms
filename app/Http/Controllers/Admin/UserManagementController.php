<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminRoleLimit;
use App\Models\User;
use App\Services\AdminRoleService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class UserManagementController extends Controller
{
    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
        ]);
        $search = trim($validated['search'] ?? '');

        return Inertia::render('admin/users/index', [
            'users' => User::query()
                ->select(['id', 'name', 'email', 'role', 'created_at'])
                ->when($search !== '', fn ($query) => $query->where(function ($matches) use ($search) {
                    $matches->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                }))
                ->orderBy('name')
                ->paginate(10)
                ->withQueryString(),
            'filters' => ['search' => $search],
            'adminCount' => User::query()->where('role', User::ROLE_ADMIN)->count(),
            'adminLimit' => AdminRoleLimit::query()->findOrFail(1)->max_admins,
            'currentUserId' => $request->user()->id,
        ]);
    }

    public function updateRole(Request $request, User $user, AdminRoleService $adminRoles): RedirectResponse
    {
        $validated = $request->validate([
            'role' => ['required', Rule::in([User::ROLE_ADMIN, User::ROLE_CUSTOMER])],
        ]);

        if ($request->user()->is($user) && $validated['role'] !== User::ROLE_ADMIN) {
            return back()->withErrors([
                'role' => 'You cannot remove your own administrator access.',
            ]);
        }

        $adminRoles->assign($user, $validated['role']);

        return back();
    }
}

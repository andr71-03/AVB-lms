<?php

namespace App\Services;

use App\Models\AdminRoleLimit;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AdminRoleService
{
    public function assign(User $user, string $role): void
    {
        if (! in_array($role, [User::ROLE_ADMIN, User::ROLE_CUSTOMER], true)) {
            throw new \InvalidArgumentException('Unsupported user role.');
        }

        DB::transaction(function () use ($user, $role) {
            $limit = AdminRoleLimit::query()->lockForUpdate()->findOrFail(1);
            $currentUser = User::query()->lockForUpdate()->findOrFail($user->id);

            if ($currentUser->role === $role) {
                return;
            }

            $adminCount = User::query()->where('role', User::ROLE_ADMIN)->count();

            if ($role === User::ROLE_ADMIN && $adminCount >= $limit->max_admins) {
                throw ValidationException::withMessages([
                    'role' => "The administrator limit of {$limit->max_admins} has been reached.",
                ]);
            }

            if ($role === User::ROLE_CUSTOMER && $adminCount <= 1) {
                throw ValidationException::withMessages([
                    'role' => 'At least one administrator must remain.',
                ]);
            }

            $currentUser->role = $role;
            $currentUser->save();
        });
    }
}

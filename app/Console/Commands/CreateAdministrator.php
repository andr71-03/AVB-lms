<?php

namespace App\Console\Commands;

use App\Models\AdminRoleLimit;
use App\Models\User;
use App\Services\AdminRoleService;
use App\Services\UserActivityLogger;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;

class CreateAdministrator extends Command
{
    protected $signature = 'app:create-admin';

    protected $description = 'Create the first administrator account using interactive prompts';

    public function handle(AdminRoleService $adminRoles, UserActivityLogger $activityLogger): int
    {
        if (User::query()->where('role', User::ROLE_ADMIN)->exists()) {
            $this->error('An administrator already exists. Use app:assign-admin to promote an existing account.');

            return self::FAILURE;
        }

        $this->line('Password input is hidden while typing. Type the password and press Enter.');

        $input = [
            'name' => $this->ask('Name'),
            'email' => $this->ask('Email address'),
            'password' => $this->secret('Password'),
            'password_confirmation' => $this->secret('Confirm password'),
        ];

        $validator = Validator::make($input, [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:'.User::class],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        if ($validator->fails()) {
            $this->error($validator->errors()->first());

            return self::FAILURE;
        }

        try {
            DB::transaction(function () use ($input, $adminRoles, $activityLogger): void {
                $limit = AdminRoleLimit::query()->lockForUpdate()->findOrFail(1);

                if ((int) $limit->getAttribute('max_admins') < 1) {
                    throw ValidationException::withMessages([
                        'role' => 'The administrator limit must allow at least one administrator.',
                    ]);
                }

                if (User::query()->where('role', User::ROLE_ADMIN)->exists()) {
                    throw ValidationException::withMessages([
                        'role' => 'An administrator already exists. Use app:assign-admin to promote an existing account.',
                    ]);
                }

                $user = User::create([
                    'name' => $input['name'],
                    'email' => $input['email'],
                    'password' => $input['password'],
                ]);

                $adminRoles->assign($user, User::ROLE_ADMIN);
                $activityLogger->record(
                    $user,
                    'user.admin_bootstrapped',
                    "{$user->name} was created as the initial administrator.",
                );
            });
        } catch (ValidationException $exception) {
            $this->error(collect($exception->errors())->flatten()->first());

            return self::FAILURE;
        }

        $this->info('Administrator account created. Sign in at /login.');

        return self::SUCCESS;
    }
}

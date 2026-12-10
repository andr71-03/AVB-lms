<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Services\AdminRoleService;
use Illuminate\Console\Command;
use Illuminate\Validation\ValidationException;

class AssignAdministrator extends Command
{
    protected $signature = 'app:assign-admin {email : Email address of an existing account}';

    protected $description = 'Promote an existing customer account to administrator';

    public function handle(AdminRoleService $adminRoles): int
    {
        $user = User::query()->where('email', $this->argument('email'))->first();

        if (! $user) {
            $this->error('No account was found with that email. Register the account as a customer first.');

            return self::FAILURE;
        }

        try {
            $adminRoles->assign($user, User::ROLE_ADMIN);
        } catch (ValidationException $exception) {
            $this->error(collect($exception->errors())->flatten()->first());

            return self::FAILURE;
        }

        $this->info("{$user->email} can now sign in at /login.");

        return self::SUCCESS;
    }
}

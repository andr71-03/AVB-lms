<?php

namespace App\Services;

use App\Models\User;
use App\Models\UserActivity;
use Illuminate\Database\Eloquent\Model;

class UserActivityLogger
{
    public function record(User $user, string $event, string $description, ?Model $subject = null): UserActivity
    {
        $activity = new UserActivity([
            'user_id' => $user->id,
            'event' => $event,
            'description' => $description,
        ]);

        if ($subject) {
            $activity->subject()->associate($subject);
        }

        $activity->save();

        return $activity;
    }
}

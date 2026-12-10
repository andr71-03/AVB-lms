<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\UserActivity;
use Inertia\Inertia;
use Inertia\Response;

class UserActivityController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/activities/index', [
            'activities' => UserActivity::query()
                ->with('user:id,name')
                ->latest()
                ->paginate(10),
        ]);
    }
}

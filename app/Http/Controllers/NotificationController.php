<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    public function index(Request $request): Response
    {
        $notificationList = $request->user()->notifications()
            ->latest()
            ->paginate(10)
            ->through(fn ($notification) => [
                'id' => $notification->id,
                'title' => $notification->data['title'] ?? 'Library update',
                'message' => $notification->data['message'] ?? '',
                'readAt' => $notification->read_at?->toISOString(),
                'createdAt' => $notification->created_at?->toISOString(),
            ]);

        return Inertia::render('notifications/index', [
            'notificationList' => $notificationList,
            'unreadCount' => $request->user()->unreadNotifications()->count(),
        ]);
    }

    public function open(Request $request, string $notification): RedirectResponse
    {
        $item = $request->user()->notifications()->findOrFail($notification);
        $url = $item->data['url'] ?? route('notifications.index', absolute: false);

        if (is_string($url) && ! str_starts_with($url, '/')) {
            $parsedUrl = parse_url($url);
            $host = $parsedUrl['host'] ?? null;
            $scheme = $parsedUrl['scheme'] ?? null;
            $path = $parsedUrl['path'] ?? null;
            $appHost = parse_url((string) config('app.url'), PHP_URL_HOST);
            $allowedHosts = array_filter([$request->getHost(), $appHost], is_string(...));

            abort_unless(
                is_string($host)
                    && in_array(strtolower($host), array_map('strtolower', $allowedHosts), true)
                    && in_array($scheme, ['http', 'https'], true)
                    && is_string($path),
                404,
            );

            $url = $path.($parsedUrl['query'] ?? '' ? '?'.$parsedUrl['query'] : '');
        }

        abort_unless(
            is_string($url)
                && str_starts_with($url, '/')
                && ! str_starts_with($url, '//')
                && ! str_starts_with($url, '/\\')
                && ! str_contains($url, "\r")
                && ! str_contains($url, "\n"),
            404,
        );

        $item->markAsRead();

        return redirect($url);
    }

    public function markAllRead(Request $request): RedirectResponse
    {
        $request->user()->unreadNotifications()->update(['read_at' => now()]);

        return to_route('notifications.index');
    }
}

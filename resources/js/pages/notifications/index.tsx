import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import type { PaginatedData } from '@/types/models';
import { Head, Link, router } from '@inertiajs/react';
import { Bell, CheckCheck } from 'lucide-react';

type NotificationItem = {
    id: string;
    title: string;
    message: string;
    readAt: string | null;
    createdAt: string | null;
};

type Props = {
    notificationList: PaginatedData<NotificationItem>;
    unreadCount: number;
};

export default function NotificationsIndex({ notificationList, unreadCount }: Props) {
    const breadcrumbs = [{ title: 'Notifications', href: route('notifications.index') }];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Notifications" />
            <main className="mx-auto w-full max-w-4xl space-y-5 p-3 md:p-5">
                <header className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
                            <Bell aria-hidden="true" />
                            Notifications
                        </h1>
                        <p className="text-muted-foreground mt-1 text-sm">{unreadCount} unread</p>
                    </div>
                    {unreadCount > 0 && (
                        <Button variant="outline" onClick={() => router.patch(route('notifications.read-all'))}>
                            <CheckCheck aria-hidden="true" />
                            Mark all as read
                        </Button>
                    )}
                </header>

                {notificationList.data.length ? (
                    <div className="grid gap-2">
                        {notificationList.data.map((notification) => (
                            <Link
                                key={notification.id}
                                href={route('notifications.open', notification.id)}
                                className={`border-border bg-card hover:bg-muted/40 rounded-lg border p-4 transition ${
                                    notification.readAt ? '' : 'border-primary/40 bg-primary/5'
                                }`}
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <h2 className="font-semibold">{notification.title}</h2>
                                        <p className="text-muted-foreground mt-1 text-sm">{notification.message}</p>
                                    </div>
                                    {!notification.readAt && <span className="bg-primary mt-1 size-2 shrink-0 rounded-full" aria-label="Unread" />}
                                </div>
                                {notification.createdAt && (
                                    <time className="text-muted-foreground mt-3 block text-xs" dateTime={notification.createdAt}>
                                        {new Date(notification.createdAt).toLocaleString()}
                                    </time>
                                )}
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="border-border bg-card rounded-xl border border-dashed p-10 text-center">
                        <p className="text-muted-foreground">No notifications yet.</p>
                    </div>
                )}

                <div className="flex flex-wrap justify-center gap-2">
                    {notificationList.links.map((link, index) => (
                        <Button
                            key={index}
                            variant={link.active ? 'default' : 'outline'}
                            size="sm"
                            disabled={!link.url}
                            onClick={() => link.url && router.get(link.url, {}, { preserveScroll: true })}
                        >
                            {link.label.replace(/&laquo;|&raquo;/g, '').trim()}
                        </Button>
                    ))}
                </div>
            </main>
        </AppLayout>
    );
}

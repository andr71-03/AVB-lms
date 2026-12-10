import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { type SharedData } from '@/types';
import { router, usePage } from '@inertiajs/react';
import { Bell } from 'lucide-react';

export function NotificationBell() {
    const { notifications } = usePage<SharedData>().props;
    const unreadCount = notifications.unreadCount;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="relative"
                        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
                    >
                        <Bell aria-hidden="true" />
                        {unreadCount > 0 && (
                            <span className="bg-destructive text-destructive-foreground absolute -top-1 -right-1 flex min-h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px]">
                                {unreadCount > 99 ? '99+' : unreadCount}
                            </span>
                        )}
                    </Button>
                }
            />
            <DropdownMenuContent align="end" className="w-[min(20rem,calc(100vw-1rem))]">
                <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {notifications.items.length ? (
                    notifications.items.map((notification) => (
                        <DropdownMenuItem
                            key={notification.id}
                            onClick={() => router.get(route('notifications.open', notification.id))}
                            className={notification.readAt ? '' : 'bg-muted/50'}
                        >
                            <span className="font-medium">{notification.title}</span>
                            <span className="text-muted-foreground line-clamp-2 text-xs">{notification.message}</span>
                            {notification.createdAt && <span className="text-muted-foreground text-[10px]">{notification.createdAt}</span>}
                        </DropdownMenuItem>
                    ))
                ) : (
                    <p className="text-muted-foreground px-2 py-4 text-center text-sm">You are all caught up.</p>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.get(route('notifications.index'))} className="w-full justify-center font-medium">
                    View all notifications
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import type { PaginatedData } from '@/types/models';
import { Head, router } from '@inertiajs/react';
import { ClipboardList } from 'lucide-react';

type Activity = {
    id: number;
    event: string;
    description: string;
    created_at: string;
    user: { id: number; name: string; email: string } | null;
};

type Props = {
    activities: PaginatedData<Activity>;
};

export default function UserActivityIndex({ activities }: Props) {
    const breadcrumbs = [{ title: 'User activity', href: route('admin.activities.index') }];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="User activity" />
            <main className="mx-auto w-full max-w-6xl space-y-6 p-4 md:p-6">
                <header>
                    <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
                        <ClipboardList aria-hidden="true" />
                        Recent user activity
                    </h1>
                    <p className="text-muted-foreground mt-1 text-sm">Account access, book uploads, and review changes.</p>
                </header>

                <div className="border-border overflow-hidden rounded-xl border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Activity</TableHead>
                                <TableHead>User</TableHead>
                                <TableHead>Event</TableHead>
                                <TableHead>Date</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {activities.data.length ? (
                                activities.data.map((activity) => (
                                    <TableRow key={activity.id}>
                                        <TableCell className="font-medium">{activity.description}</TableCell>
                                        <TableCell>{activity.user?.name ?? 'Deleted user'}</TableCell>
                                        <TableCell className="text-muted-foreground">{activity.event.replaceAll('.', ' ')}</TableCell>
                                        <TableCell>{new Date(activity.created_at).toLocaleString()}</TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-muted-foreground h-24 text-center">
                                        No activity has been recorded yet.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                <div className="flex flex-wrap justify-center gap-2">
                    {activities.links.map((link, index) => (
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

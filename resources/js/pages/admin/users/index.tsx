import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import type { PaginatedData } from '@/types/models';
import { Head, Link, router } from '@inertiajs/react';
import { ShieldCheck, UserRound, UsersRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';

type ManagedUser = {
    id: number;
    name: string;
    email: string;
    role: 'customer' | 'admin';
    created_at: string;
};

type Props = {
    users: PaginatedData<ManagedUser>;
    filters: { search: string };
    adminCount: number;
    adminLimit: number;
    currentUserId: number;
};

function paginationLabel(label: string) {
    return label.replace(/&laquo;|&raquo;/g, '').trim();
}

export default function UserAccess({ users, filters, adminCount, adminLimit, currentUserId }: Props) {
    const [search, setSearch] = useState(filters.search);
    const [feedback, setFeedback] = useState('');
    const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);
    const breadcrumbs = [{ title: 'User access', href: route('admin.users.index') }];

    function searchUsers(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        router.get(route('admin.users.index'), { search }, { preserveState: true, replace: true });
    }

    function updateRole(user: ManagedUser) {
        const role = user.role === 'admin' ? 'customer' : 'admin';
        if (role === 'admin' && !window.confirm(`Grant administrator access to ${user.name}?`)) {
            return;
        }

        setFeedback('');
        setUpdatingUserId(user.id);

        router.patch(
            route('admin.users.update-role', user.id),
            { role },
            {
                preserveScroll: true,
                onSuccess: () => setFeedback(`${user.name} is now a ${role === 'admin' ? 'administrator' : 'customer'}.`),
                onError: (errors) => setFeedback(errors.role ?? 'Could not update this account role.'),
                onFinish: () => setUpdatingUserId(null),
            },
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="User access" />
            <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 md:p-6">
                <header className="space-y-2">
                    <p className="text-primary flex items-center gap-2 text-sm font-semibold tracking-wide uppercase">
                        <ShieldCheck className="size-4" aria-hidden="true" />
                        Administrator tools
                    </p>
                    <h1 className="text-3xl font-semibold tracking-tight">User access</h1>
                    <p className="text-muted-foreground">
                        Assign administrator access to trusted accounts. Promotions require confirmation; new registrations are customers and cannot
                        grant themselves admin access.
                    </p>
                </header>

                <section className="border-border bg-card flex flex-col gap-4 rounded-xl border p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <span className="bg-primary/10 text-primary flex size-11 items-center justify-center rounded-xl">
                            <UsersRound className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <h2 className="font-semibold">Administrator limit</h2>
                            <p className="text-muted-foreground text-sm">
                                {adminCount} of {adminLimit} administrator accounts assigned
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-2" aria-label={`${adminCount} of ${adminLimit} administrator positions assigned`}>
                        {Array.from({ length: adminLimit }, (_, index) => (
                            <span key={index} className={`h-2 w-10 rounded-full ${index < adminCount ? 'bg-primary' : 'bg-muted'}`} />
                        ))}
                    </div>
                </section>

                <form onSubmit={searchUsers} className="flex gap-2">
                    <label className="sr-only" htmlFor="user-search">
                        Search accounts
                    </label>
                    <Input
                        id="user-search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Find an account by name or email"
                        className="h-10 rounded-lg px-3"
                    />
                    <Button type="submit" className="rounded-lg px-4">
                        Search
                    </Button>
                    {filters.search && (
                        <Button variant="outline" asChild className="rounded-lg">
                            <Link href={route('admin.users.index')}>Clear</Link>
                        </Button>
                    )}
                </form>

                {feedback && (
                    <p role="status" className="border-border bg-muted rounded-lg border px-4 py-3 text-sm">
                        {feedback}
                    </p>
                )}

                <section aria-label="Accounts">
                    {users.data.length ? (
                        <ul className="divide-border border-border overflow-hidden rounded-xl border">
                            {users.data.map((user) => {
                                const isSelf = user.id === currentUserId;
                                const atLimit = adminCount >= adminLimit;
                                const isLastAdmin = user.role === 'admin' && adminCount <= 1;
                                const disabled = isSelf || (user.role === 'customer' ? atLimit : isLastAdmin);

                                return (
                                    <li
                                        key={user.id}
                                        className="bg-card flex flex-col gap-4 border-b p-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span className="bg-muted text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-full">
                                                {user.role === 'admin' ? (
                                                    <ShieldCheck className="size-5" aria-hidden="true" />
                                                ) : (
                                                    <UserRound className="size-5" aria-hidden="true" />
                                                )}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="truncate font-medium">
                                                    {user.name} {isSelf && <span className="text-muted-foreground text-xs">(you)</span>}
                                                </p>
                                                <p className="text-muted-foreground truncate text-sm">{user.email}</p>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                    user.role === 'admin' ? 'bg-primary/10 text-primary' : 'bg-secondary text-secondary-foreground'
                                                }`}
                                            >
                                                {user.role === 'admin' ? 'Administrator' : 'Customer'}
                                            </span>
                                            <Button
                                                type="button"
                                                variant={user.role === 'admin' ? 'outline' : 'default'}
                                                size="sm"
                                                disabled={disabled || updatingUserId !== null}
                                                onClick={() => updateRole(user)}
                                                title={
                                                    isSelf
                                                        ? 'You cannot change your own administrator access'
                                                        : atLimit && user.role === 'customer'
                                                          ? 'The administrator limit has been reached'
                                                          : isLastAdmin
                                                            ? 'At least one administrator must remain'
                                                            : undefined
                                                }
                                            >
                                                {updatingUserId === user.id
                                                    ? 'Updating…'
                                                    : user.role === 'admin'
                                                      ? 'Remove admin access'
                                                      : 'Make administrator'}
                                            </Button>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <div className="border-border bg-card text-muted-foreground rounded-xl border border-dashed p-8 text-center">
                            No accounts match that search.
                        </div>
                    )}
                </section>

                {users.last_page > 1 && (
                    <nav className="flex flex-wrap justify-center gap-2" aria-label="Account pages">
                        {users.links.map((link, index) => (
                            <Button
                                key={index}
                                variant={link.active ? 'default' : 'outline'}
                                size="sm"
                                disabled={!link.url}
                                onClick={() => link.url && router.get(link.url, {}, { preserveState: true, preserveScroll: true })}
                                aria-label={paginationLabel(link.label) || 'Pagination control'}
                            >
                                {paginationLabel(link.label)}
                            </Button>
                        ))}
                    </nav>
                )}
            </main>
        </AppLayout>
    );
}

// import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
// import AppLayout from '@/layouts/app-layout';
// import { type BreadcrumbItem } from '@/types';
// import { Head } from '@inertiajs/react';

// const breadcrumbs: BreadcrumbItem[] = [
//     {
//         title: 'Dashboard',
//         href: '/dashboard',
//     },
// ];

// export default function Dashboard() {
//     return (
//         <AppLayout breadcrumbs={breadcrumbs}>
//             <Head title="Dashboard" />
//             <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
//                 <div className="grid auto-rows-min gap-4 md:grid-cols-3">
//                     <div className="border-sidebar-border/70 dark:border-sidebar-border relative aspect-video overflow-hidden rounded-xl border">
//                         <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
//                     </div>
//                     <div className="border-sidebar-border/70 dark:border-sidebar-border relative aspect-video overflow-hidden rounded-xl border">
//                         <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
//                     </div>
//                     <div className="border-sidebar-border/70 dark:border-sidebar-border relative aspect-video overflow-hidden rounded-xl border">
//                         <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
//                     </div>
//                 </div>
//                 <div className="border-sidebar-border/70 dark:border-sidebar-border relative min-h-[100vh] flex-1 rounded-xl border md:min-h-min">
//                     <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
//                 </div>
//             </div>
//         </AppLayout>
//     );
// }

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, Bell, BookCopy, BookOpen, FileClock, LibraryBig, Search, Star, Tag, Upload, UserRound, UsersRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

type DashboardCard = {
    title: string;
    description: string;
    href: string;
    icon: string;
    count: number;
    countLabel: string;
    items: { label: string; detail: string | null; href: string }[];
};

export default function Dashboard({ cards }: { cards: DashboardCard[] }) {
    const [query, setQuery] = useState('');
    const cardIcons: Record<string, LucideIcon> = {
        Books: BookOpen,
        Authors: UserRound,
        Publishers: LibraryBig,
        'Author Profiles': UserRound,
        Reviews: Star,
        Genres: Tag,
        'My uploads': Upload,
        'My reviews': BookCopy,
        'User access': UsersRound,
        'User activity': FileClock,
        Notifications: Bell,
    };

    function searchLibrary(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const searchQuery = query.trim();

        if (searchQuery) {
            router.get(route('search.index'), { q: searchQuery });
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="min-h-[calc(100vh-4rem)] bg-[#f7f3ed] p-4 text-[#30251f] md:p-7">
                <div className="mx-auto max-w-[1380px]">
                    <header className="mb-6">
                        <div>
                            <p className="text-sm font-semibold tracking-[0.18em] text-[#9a6a45] uppercase">Library management</p>
                            <h1 className="mt-1 text-3xl font-bold tracking-tight md:text-4xl">Good morning</h1>
                        </div>
                    </header>

                    <section className="relative mb-5 overflow-hidden rounded-3xl bg-[#493127] px-5 py-5 text-white shadow-[0_14px_36px_rgba(73,49,39,0.14)] md:px-7">
                        <div className="absolute -top-24 right-10 size-56 rounded-full border-[34px] border-[#d8ad7d]/10" />
                        <div className="relative grid gap-4 lg:grid-cols-[1fr_460px] lg:items-center">
                            <div>
                                <p className="text-sm font-medium text-[#ddb58e]">Everything in one place</p>
                                <h2 className="mt-1 max-w-xl text-xl font-semibold md:text-2xl">Keep the library organized and ready to explore.</h2>
                            </div>
                            <form onSubmit={searchLibrary} className="flex gap-2" role="search">
                                <label className="sr-only" htmlFor="dashboard-search">
                                    Search library records
                                </label>
                                <div className="relative flex-1">
                                    <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#806a5d]" />
                                    <Input
                                        id="dashboard-search"
                                        type="search"
                                        value={query}
                                        onChange={(event) => setQuery(event.target.value)}
                                        placeholder="Search books, authors, genres..."
                                        className="h-10 border-0 bg-white pl-11 text-[#30251f] shadow-sm"
                                    />
                                </div>
                                <Button type="submit" disabled={!query.trim()} className="h-10 bg-[#d3a16f] px-4 text-[#38271f] hover:bg-[#dfb586]">
                                    Search
                                </Button>
                            </form>
                        </div>
                    </section>

                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                        {cards.map((card) => {
                            const Icon = cardIcons[card.title] ?? LibraryBig;
                            return (
                                <article
                                    key={card.title}
                                    className="group flex min-w-0 flex-col rounded-2xl border border-[#e9e1d7] bg-white p-4 shadow-[0_6px_18px_rgba(73,49,39,0.05)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_26px_rgba(73,49,39,0.1)]"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex size-10 items-center justify-center rounded-xl bg-[#eee3d5] text-[#79543a]">
                                            <Icon className="size-[18px]" />
                                        </div>
                                        <div className="text-right">
                                            <p className="text-2xl font-bold tabular-nums">{card.count}</p>
                                            <p className="text-xs text-[#9b8f86]">{card.countLabel}</p>
                                        </div>
                                    </div>
                                    <h2 className="mt-3 text-lg font-bold">{card.title}</h2>
                                    <p className="mt-1 min-h-9 text-sm leading-5 text-[#81756d]">{card.description}</p>
                                    {card.items.length > 0 && (
                                        <>
                                            <div className="my-3 h-px bg-[#eee8e1]" />
                                            <h3 className="mb-2 text-[11px] font-bold tracking-[0.12em] text-[#a18e7f] uppercase">Latest</h3>
                                        </>
                                    )}
                                    {card.items.length > 0 ? (
                                        <ul className="min-w-0 flex-1 space-y-1.5">
                                            {card.items.slice(0, 2).map((item) => (
                                                <li key={item.href}>
                                                    <Link href={item.href} className="block truncate text-sm font-semibold hover:text-[#9a6a45]">
                                                        {item.label}
                                                    </Link>
                                                    {item.detail && <p className="truncate text-xs text-[#9b8f86]">{item.detail}</p>}
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <div className="flex-1" />
                                    )}
                                    <Button
                                        asChild
                                        variant="ghost"
                                        className="mt-4 h-9 w-full justify-between rounded-lg bg-[#f7f3ed] px-3 text-[#5a4032] hover:bg-[#eee3d5]"
                                    >
                                        <Link href={card.href}>
                                            Open {card.title}
                                            <ArrowRight className="size-4" />
                                        </Link>
                                    </Button>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

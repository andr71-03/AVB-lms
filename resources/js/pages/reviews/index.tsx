import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import type { PaginatedData } from '@/types/models';
import { Head, Link, router } from '@inertiajs/react';
import { MessageSquareText, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';

type Review = {
    id: number;
    stars: number;
    comment: string | null;
    created_at?: string;
    user: { id: number; name: string } | null;
    reviewable: { id: number; title: string } | null;
};

type Props = {
    reviews: PaginatedData<Review>;
    filters: {
        search: string;
    };
};

function paginationLabel(label: string): string {
    return label.replace(/&laquo;|&raquo;/g, '').trim();
}

export default function ReviewsIndex({ reviews, filters }: Props) {
    const [search, setSearch] = useState(filters.search);

    function searchHandler(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        router.get(route('reviews.index'), { search }, { preserveState: true, replace: true });
    }

    function deleteReview(review: Review) {
        if (window.confirm('Are you sure you want to delete this review?')) {
            router.delete(route('reviews.destroy', review.id));
        }
    }

    return (
        <AppLayout>
            <Head title="Reviews" />

            <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 md:p-6">
                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight">Reviews</h1>
                        <p className="text-muted-foreground text-sm">Manage ratings, comments, and the reader assigned to each book review.</p>
                    </div>
                    <Button asChild>
                        <Link href={route('reviews.create')}>
                            <Plus aria-hidden="true" />
                            Add Review
                        </Link>
                    </Button>
                </header>

                <form onSubmit={searchHandler} className="flex items-center gap-2">
                    <label className="sr-only" htmlFor="review-search">
                        Search reviews
                    </label>
                    <Input
                        id="review-search"
                        type="search"
                        placeholder="Search reviews..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                    <Button type="submit">
                        <Search aria-hidden="true" />
                        <span className="sr-only sm:not-sr-only">Search</span>
                    </Button>
                    {filters.search && (
                        <Button variant="outline" asChild>
                            <Link href={route('reviews.index')}>Clear</Link>
                        </Button>
                    )}
                </form>

                {reviews.data.length > 0 ? (
                    <ul className="grid gap-3 lg:grid-cols-2">
                        {reviews.data.map((review) => (
                            <li key={review.id} className="min-w-0">
                                <article className="border-border bg-card flex h-full flex-col gap-4 rounded-xl border p-4 shadow-sm sm:p-5">
                                    <header className="flex flex-wrap items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="truncate font-semibold">{review.user?.name ?? 'Unknown user'}</p>
                                            <p className="text-muted-foreground mt-1 flex items-center gap-1.5 text-sm">
                                                <MessageSquareText className="size-4 shrink-0" aria-hidden="true" />
                                                <span className="truncate">{review.reviewable?.title ?? 'Unknown book'}</span>
                                            </p>
                                        </div>
                                        <div className="bg-primary/5 flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5">
                                            <Star className="size-4 fill-amber-400 text-amber-500" aria-hidden="true" />
                                            <span className="font-semibold">{review.stars}</span>
                                            <span className="text-muted-foreground text-xs">/ 5</span>
                                        </div>
                                    </header>

                                    <div className="bg-muted/40 min-w-0 flex-1 rounded-lg p-3">
                                        <p className="text-muted-foreground mb-1 text-xs font-medium tracking-wide uppercase">Comment</p>
                                        <p className="text-sm leading-6 [overflow-wrap:anywhere] whitespace-pre-wrap">
                                            {review.comment || 'No comment provided.'}
                                        </p>
                                    </div>

                                    <footer className="border-border flex flex-wrap items-center justify-between gap-3 border-t pt-3">
                                        <span className="text-muted-foreground text-xs">
                                            {review.created_at ? new Date(review.created_at).toLocaleDateString('en-GB') : `Review #${review.id}`}
                                        </span>
                                        <div className="flex flex-wrap gap-2">
                                            <Button variant="outline" size="sm" asChild>
                                                <Link href={route('reviews.edit', review.id)}>
                                                    <Pencil aria-hidden="true" />
                                                    Edit review
                                                </Link>
                                            </Button>
                                            <Button variant="destructive" size="sm" onClick={() => deleteReview(review)}>
                                                <Trash2 aria-hidden="true" />
                                                Delete
                                            </Button>
                                        </div>
                                    </footer>
                                </article>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="border-border bg-card rounded-xl border border-dashed p-10 text-center">
                        <p className="font-medium">No reviews found.</p>
                        <p className="text-muted-foreground mt-1 text-sm">Try another search or add a new review.</p>
                    </div>
                )}

                {reviews.last_page > 1 && (
                    <nav className="flex flex-wrap items-center justify-center gap-2" aria-label="Review pages">
                        {reviews.links.map((link, index) => (
                            <Button
                                key={index}
                                variant={link.active ? 'default' : 'outline'}
                                size="sm"
                                disabled={!link.url}
                                onClick={() => {
                                    if (link.url) {
                                        router.get(link.url, {}, { preserveState: true, preserveScroll: true });
                                    }
                                }}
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

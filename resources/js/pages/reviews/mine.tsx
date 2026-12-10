import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import type { PaginatedData } from '@/types/models';
import { Head, Link, router } from '@inertiajs/react';
import { BookOpen, Pencil, Star, Trash2 } from 'lucide-react';

type ReviewItem = {
    id: number;
    stars: number;
    comment: string | null;
    createdAt: string | null;
    book: { id: number; title: string } | null;
};

type Props = {
    reviews: PaginatedData<ReviewItem>;
};

export default function MyReviews({ reviews }: Props) {
    function deleteReview(review: ReviewItem) {
        if (window.confirm(`Delete your review of ${review.book?.title ?? 'this book'}?`)) {
            router.delete(route('my-reviews.destroy', review.id), { preserveScroll: true });
        }
    }

    return (
        <AppLayout breadcrumbs={[{ title: 'My reviews', href: route('my-reviews.index') }]}>
            <Head title="My reviews" />
            <main className="mx-auto flex w-full max-w-5xl flex-col gap-5 p-3 sm:p-5">
                <header className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <p className="text-primary flex items-center gap-2 text-sm font-medium">
                            <Star className="size-4" aria-hidden="true" />
                            Your reviews
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight">My reviews</h1>
                        <p className="text-muted-foreground mt-1 text-sm">Edit or remove reviews you have written.</p>
                    </div>
                    <Button size="sm" variant="outline" asChild>
                        <Link href={route('catalog.index')}>
                            <BookOpen aria-hidden="true" />
                            Browse books
                        </Link>
                    </Button>
                </header>

                {reviews.data.length ? (
                    <ul className="grid gap-3">
                        {reviews.data.map((review) => (
                            <li key={review.id} className="border-border bg-card rounded-xl border p-3 sm:p-4">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        {review.book ? (
                                            <Link
                                                href={route('catalog.books.show', review.book.id)}
                                                className="hover:text-primary text-base font-semibold focus-visible:underline"
                                            >
                                                {review.book.title}
                                            </Link>
                                        ) : (
                                            <h2 className="text-base font-semibold">Book no longer available</h2>
                                        )}
                                        {review.createdAt && (
                                            <time dateTime={review.createdAt} className="text-muted-foreground mt-1 block text-xs">
                                                Reviewed {new Date(review.createdAt).toLocaleDateString()}
                                            </time>
                                        )}
                                    </div>
                                    <div className="flex shrink-0 items-center gap-2" aria-label={`${review.stars} out of 5 stars`}>
                                        <span className="text-amber-500" aria-hidden="true">
                                            {'★'.repeat(review.stars)}
                                        </span>
                                        <span className="text-muted-foreground text-sm">{review.stars}/5</span>
                                    </div>
                                </div>
                                {review.comment && (
                                    <p className="text-muted-foreground mt-2 text-sm leading-6 whitespace-pre-wrap">{review.comment}</p>
                                )}
                                <div className="mt-3 flex flex-wrap justify-end gap-2 border-t pt-3">
                                    <Button size="sm" variant="outline" asChild>
                                        <Link href={route('my-reviews.edit', review.id)}>
                                            <Pencil aria-hidden="true" />
                                            Edit
                                        </Link>
                                    </Button>
                                    <Button size="sm" variant="destructive" onClick={() => deleteReview(review)}>
                                        <Trash2 aria-hidden="true" />
                                        Delete
                                    </Button>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="border-border bg-card rounded-xl border border-dashed p-6 text-center">
                        <Star className="text-muted-foreground mx-auto size-8" aria-hidden="true" />
                        <p className="mt-3 font-medium">You haven't reviewed any books yet.</p>
                        <p className="text-muted-foreground mt-1 text-sm">Reviews you leave will be collected here.</p>
                        <Button size="sm" className="mt-3" asChild>
                            <Link href={route('catalog.index')}>Find a book to review</Link>
                        </Button>
                    </div>
                )}

                {reviews.last_page > 1 && (
                    <nav className="flex flex-wrap justify-center gap-2" aria-label="My reviews pages">
                        {reviews.links.map((link, index) => (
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
                    </nav>
                )}
            </main>
        </AppLayout>
    );
}

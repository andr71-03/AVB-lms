import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Star } from 'lucide-react';
import type { FormEvent } from 'react';

type Props = {
    review: {
        id: number;
        stars: number;
        comment: string | null;
        book: { id: number; title: string } | null;
    };
};

export default function EditMyReview({ review }: Props) {
    const form = useForm({
        stars: String(review.stars),
        comment: review.comment ?? '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.patch(route('my-reviews.update', review.id));
    }

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'My reviews', href: route('my-reviews.index') },
                { title: 'Edit review', href: route('my-reviews.edit', review.id) },
            ]}
        >
            <Head title="Edit my review" />
            <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-3 md:p-5">
                <Button size="sm" variant="outline" className="self-start" asChild>
                    <Link href={route('my-reviews.index')}>
                        <ArrowLeft aria-hidden="true" />
                        My reviews
                    </Link>
                </Button>
                <section className="border-border bg-card rounded-xl border p-4 shadow-sm sm:p-5">
                    <header className="border-border mb-4 border-b pb-3">
                        <p className="text-primary flex items-center gap-1.5 text-xs font-medium">
                            <Star className="size-3.5" aria-hidden="true" />
                            Your review
                        </p>
                        <h1 className="mt-1 text-xl font-semibold tracking-tight">Edit review</h1>
                        {review.book && (
                            <p className="text-muted-foreground mt-1 text-sm">
                                For{' '}
                                <Link className="text-primary hover:underline" href={route('catalog.books.show', review.book.id)}>
                                    {review.book.title}
                                </Link>
                            </p>
                        )}
                    </header>
                    <form onSubmit={submit} className="grid gap-4">
                        <div className="grid max-w-xs gap-2">
                            <Label htmlFor="review-stars">Rating</Label>
                            <Input
                                id="review-stars"
                                type="number"
                                min={1}
                                max={5}
                                value={form.data.stars}
                                onChange={(event) => form.setData('stars', event.target.value)}
                                disabled={form.processing}
                                required
                            />
                            {form.errors.stars && <p className="text-destructive text-sm">{form.errors.stars}</p>}
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="review-comment">Comment (optional)</Label>
                            <textarea
                                id="review-comment"
                                rows={4}
                                maxLength={5000}
                                value={form.data.comment}
                                onChange={(event) => form.setData('comment', event.target.value)}
                                disabled={form.processing}
                                className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring/50 min-h-24 w-full rounded-md border px-3 py-2 text-sm outline-none focus-visible:ring-2 disabled:opacity-50"
                            />
                            {form.errors.comment && <p className="text-destructive text-sm">{form.errors.comment}</p>}
                        </div>
                        <div className="flex flex-wrap justify-end gap-2">
                            <Button size="sm" variant="outline" asChild>
                                <Link href={route('my-reviews.index')}>Cancel</Link>
                            </Button>
                            <Button size="sm" type="submit" disabled={form.processing}>
                                {form.processing ? 'Saving…' : 'Save review'}
                            </Button>
                        </div>
                    </form>
                </section>
            </main>
        </AppLayout>
    );
}

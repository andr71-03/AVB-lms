import SearchableSelect from '@/components/searchable-select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';

type UserOption = {
    id: number;
    name: string;
};

type BookOption = {
    id: number;
    title: string;
};

type ReviewData = {
    id: number;
    user_id: number;
    stars: number;
    comment: string | null;
    reviewable_id: number;
};

type Props = {
    review?: ReviewData;
    users: UserOption[];
    books: BookOption[];
};

export default function ReviewForm({ review, users, books }: Props) {
    const isEditing = Boolean(review);
    const form = useForm({
        user_id: review ? String(review.user_id) : '',
        book_id: review ? String(review.reviewable_id) : '',
        stars: review ? String(review.stars) : '5',
        comment: review?.comment ?? '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (review) {
            form.put(route('reviews.update', review.id));
            return;
        }

        form.post(route('reviews.store'));
    }

    return (
        <form onSubmit={submit} className="max-w-2xl space-y-6">
            <div className="space-y-2">
                <Label htmlFor="user_id">User</Label>
                <SearchableSelect
                    id="user_id"
                    value={form.data.user_id}
                    onValueChange={(value) => form.setData('user_id', value)}
                    options={users.map((user) => ({ id: user.id, label: user.name }))}
                    placeholder="Select a user"
                    required
                    disabled={form.processing}
                    invalid={Boolean(form.errors.user_id)}
                />
                {form.errors.user_id && <p className="text-destructive text-sm">{form.errors.user_id}</p>}
            </div>

            <div className="space-y-2">
                <Label htmlFor="book_id">Book</Label>
                <SearchableSelect
                    id="book_id"
                    value={form.data.book_id}
                    onValueChange={(value) => form.setData('book_id', value)}
                    options={books.map((book) => ({ id: book.id, label: book.title }))}
                    placeholder="Select a book"
                    required
                    disabled={form.processing}
                    invalid={Boolean(form.errors.book_id)}
                />
                {form.errors.book_id && <p className="text-destructive text-sm">{form.errors.book_id}</p>}
            </div>

            <div className="space-y-2">
                <Label htmlFor="stars">Rating (1–5 stars)</Label>
                <Input
                    id="stars"
                    name="stars"
                    type="number"
                    min={1}
                    max={5}
                    required
                    value={form.data.stars}
                    onChange={(event) => form.setData('stars', event.target.value)}
                    disabled={form.processing}
                    aria-invalid={Boolean(form.errors.stars)}
                />
                {form.errors.stars && <p className="text-destructive text-sm">{form.errors.stars}</p>}
            </div>

            <div className="space-y-2">
                <Label htmlFor="comment">Comment</Label>
                <textarea
                    id="comment"
                    name="comment"
                    value={form.data.comment}
                    onChange={(event) => form.setData('comment', event.target.value)}
                    disabled={form.processing}
                    aria-invalid={Boolean(form.errors.comment)}
                    maxLength={5000}
                    rows={5}
                    className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring/50 flex w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-3 disabled:opacity-50"
                    placeholder="Write an optional comment"
                />
                {form.errors.comment && <p className="text-destructive text-sm">{form.errors.comment}</p>}
            </div>

            <div className="flex items-center justify-end gap-2">
                <Button type="submit" disabled={form.processing}>
                    {form.processing ? 'Saving...' : isEditing ? 'Update Review' : 'Create Review'}
                </Button>
                <Button variant="outline" size="lg" asChild>
                    <Link href={route('reviews.index')}>Cancel</Link>
                </Button>
            </div>
        </form>
    );
}

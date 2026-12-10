import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import ReviewForm from './review-form';

type Props = {
    review: {
        id: number;
        user_id: number;
        stars: number;
        comment: string | null;
        reviewable_id: number;
    };
    users: { id: number; name: string }[];
    books: { id: number; title: string }[];
};

export default function Edit({ review, users, books }: Props) {
    return (
        <AppLayout>
            <Head title="Edit Review" />
            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">Edit Review</h1>
                    <p className="text-muted-foreground text-sm">Update this book rating and review.</p>
                </div>
                <ReviewForm review={review} users={users} books={books} />
            </div>
        </AppLayout>
    );
}

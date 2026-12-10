import ResourceFormPanel from '@/components/resource-form-panel';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import ReviewForm from './review-form';

type Props = {
    users: { id: number; name: string }[];
    books: { id: number; title: string }[];
};

export default function Create({ users, books }: Props) {
    return (
        <AppLayout>
            <Head title="Create Review" />
            <ResourceFormPanel title="Create Review" description="Add a user rating and review for a book." accent="rose">
                <ReviewForm users={users} books={books} />
            </ResourceFormPanel>
        </AppLayout>
    );
}

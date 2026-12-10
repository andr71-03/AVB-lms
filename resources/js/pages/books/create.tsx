import ResourceFormPanel from '@/components/resource-form-panel';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import BookForm from './book-form';

type Props = {
    authors: { id: number; name: string }[];
    publishers: { id: number; publisher_name: string }[];
    genres: { id: number; genre_name: string }[];
};

export default function Create({ authors, publishers, genres }: Props) {
    return (
        <AppLayout>
            <Head title="Create Book" />
            <ResourceFormPanel title="Create Book" description="Add a book to your library." accent="blue">
                <BookForm authors={authors} publishers={publishers} genres={genres} />
            </ResourceFormPanel>
        </AppLayout>
    );
}

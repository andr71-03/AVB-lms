import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import BookForm from './book-form';

type Props = {
    book: {
        id: number;
        author_id: number | null;
        author_name: string | null;
        publisher_id: number | null;
        title: string;
        slug: string;
        isbn: string | null;
        description: string | null;
        content: string;
        image: string | null;
    };
    authors: { id: number; name: string }[];
    publishers: { id: number; publisher_name: string }[];
    genres: { id: number; genre_name: string }[];
    selectedGenreIds: number[];
};

export default function Edit({ book, authors, publishers, genres, selectedGenreIds }: Props) {
    return (
        <AppLayout>
            <Head title="Edit Book" />
            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Edit Book</h1>
                    <p className="text-muted-foreground text-sm">Update this book's details.</p>
                </div>
                <BookForm
                    book={book}
                    authors={authors}
                    publishers={publishers}
                    genres={genres}
                    selectedGenreIds={selectedGenreIds}
                />
            </div>
        </AppLayout>
    );
}

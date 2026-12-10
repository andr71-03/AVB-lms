import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import AuthorForm from './author-form';

type Props = {
    author: { id: number; name: string; publisher_id: number | null };
    publishers: { id: number; publisher_name: string }[];
};

export default function Edit({ author, publishers }: Props) {
    return (
        <AppLayout>
            <Head title="Edit Author" />
            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Edit Author</h1>
                    <p className="text-muted-foreground text-sm">Update author details.</p>
                </div>
                <AuthorForm author={author} publishers={publishers} />
            </div>
        </AppLayout>
    );
}

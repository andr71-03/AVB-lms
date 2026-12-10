import ResourceForm from '@/components/resource-form';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';

export default function Edit({ genre }: { genre: { id: number; genre_name: string } }) {
    return (
        <AppLayout>
            <Head title="Edit Genre" />
            <div className="flex flex-col gap-6 p-4 md:p-6">
                <h1 className="text-2xl font-semibold tracking-tight">Edit Genre</h1>
                <ResourceForm
                    values={{ genre_name: genre.genre_name }}
                    fields={[{ name: 'genre_name', label: 'Genre name' }]}
                    storeUrl={route('genres.store')}
                    updateUrl={route('genres.update', genre.id)}
                    indexUrl={route('genres.index')}
                />
            </div>
        </AppLayout>
    );
}

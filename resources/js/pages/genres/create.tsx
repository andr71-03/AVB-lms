import ResourceForm from '@/components/resource-form';
import ResourceFormPanel from '@/components/resource-form-panel';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';

export default function Create() {
    return (
        <AppLayout>
            <Head title="Create Genre" />
            <ResourceFormPanel title="Create Genre" description="Organize books by adding a genre." accent="orange">
                <ResourceForm
                    values={{ genre_name: '' }}
                    fields={[{ name: 'genre_name', label: 'Genre name' }]}
                    storeUrl={route('genres.store')}
                    indexUrl={route('genres.index')}
                />
            </ResourceFormPanel>
        </AppLayout>
    );
}

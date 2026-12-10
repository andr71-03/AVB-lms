import ResourceFormPanel from '@/components/resource-form-panel';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import AuthorForm from './author-form';

export default function Create({ publishers }: { publishers: { id: number; publisher_name: string }[] }) {
    return (
        <AppLayout>
            <Head title="Create Author" />
            <ResourceFormPanel title="Create Author" description="Add an author to your library." accent="amber">
                <AuthorForm publishers={publishers} />
            </ResourceFormPanel>
        </AppLayout>
    );
}

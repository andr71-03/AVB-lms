import ResourceFormPanel from '@/components/resource-form-panel';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import PublisherForm from './publisherForm';

export default function Create() {
    return (
        <AppLayout>
            <Head title="Create Publisher" />
            <ResourceFormPanel title="Create Publisher" description="Add a publishing partner to your library." accent="emerald">
                <PublisherForm />
            </ResourceFormPanel>
        </AppLayout>
    );
}

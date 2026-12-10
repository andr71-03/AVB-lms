import ResourceFormPanel from '@/components/resource-form-panel';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import ProfileForm from './profile-form';

export default function Create({ authors }: { authors: { id: number; name: string }[] }) {
    return (
        <AppLayout>
            <Head title="Create Author Profile" />
            <ResourceFormPanel title="Create Author Profile" description="Add a biography for an author." accent="violet">
                <ProfileForm authors={authors} />
            </ResourceFormPanel>
        </AppLayout>
    );
}

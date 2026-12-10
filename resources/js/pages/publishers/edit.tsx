import AppLayout from '@/layouts/app-layout';
import type { Publisher } from '@/types/models';
import { Head } from '@inertiajs/react';
import PublisherForm from './publisherForm';

export default function Edit({ publisher }: { publisher: Publisher }) {
    return (
        <AppLayout>
            <Head title="Edit Publisher" />
            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Edit Publisher</h1>
                    <p className="text-muted-foreground text-sm">Update publisher details.</p>
                </div>
                <PublisherForm publisher={publisher} />
            </div>
        </AppLayout>
    );
}

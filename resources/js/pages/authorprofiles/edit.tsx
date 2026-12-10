import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import ProfileForm from './profile-form';

type Props = {
    authorProfile: { id: number; author_id: number; bio: string | null };
    authors: { id: number; name: string }[];
};

export default function Edit({ authorProfile, authors }: Props) {
    return (
        <AppLayout>
            <Head title="Edit Author Profile" />
            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Edit Author Profile</h1>
                    <p className="text-muted-foreground text-sm">Update this author's biography.</p>
                </div>
                <ProfileForm authorProfile={authorProfile} authors={authors} />
            </div>
        </AppLayout>
    );
}

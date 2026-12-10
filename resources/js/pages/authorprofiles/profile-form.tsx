import SearchableSelect from '@/components/searchable-select';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type Props = {
    authorProfile?: { id: number; author_id: number; bio: string | null };
    authors: { id: number; name: string }[];
};

export default function ProfileForm({ authorProfile, authors }: Props) {
    const form = useForm({
        author_id: authorProfile ? String(authorProfile.author_id) : '',
        bio: authorProfile?.bio ?? '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (authorProfile) {
            form.put(route('authorprofiles.update', authorProfile.id));
        } else {
            form.post(route('authorprofiles.store'));
        }
    }

    return (
        <form onSubmit={submit} className="max-w-2xl space-y-5">
            <div className="grid gap-2">
                <Label htmlFor="author_id">Author</Label>
                <SearchableSelect
                    id="author_id"
                    value={form.data.author_id}
                    onValueChange={(value) => form.setData('author_id', value)}
                    options={authors.map((author) => ({ id: author.id, label: author.name }))}
                    placeholder="Select an author"
                    required
                    disabled={form.processing}
                    invalid={Boolean(form.errors.author_id)}
                />
                {form.errors.author_id && <p className="text-destructive text-sm">{form.errors.author_id}</p>}
            </div>
            <div className="grid gap-2">
                <Label htmlFor="bio">Bio</Label>
                <textarea
                    id="bio"
                    rows={6}
                    value={form.data.bio}
                    onChange={(event) => form.setData('bio', event.target.value)}
                    disabled={form.processing}
                    className="border-input bg-background rounded-md border px-3 py-2 text-sm"
                    placeholder="Write an author biography"
                />
                {form.errors.bio && <p className="text-destructive text-sm">{form.errors.bio}</p>}
            </div>
            <div className="flex justify-end gap-2">
                <Button type="submit" disabled={form.processing}>
                    {form.processing ? 'Saving...' : authorProfile ? 'Update Profile' : 'Create Profile'}
                </Button>
                <Button variant="outline" asChild>
                    <Link href={route('authorprofiles.index')}>Cancel</Link>
                </Button>
            </div>
        </form>
    );
}

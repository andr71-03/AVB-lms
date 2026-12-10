import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';

import { Publisher } from '@/types/models';

type Props = {
    publisher?: Publisher;
};

export default function PublisherForm({ publisher }: Props) {
    const isEditing = Boolean(publisher);

    const form = useForm({
        publisher_name: publisher?.publisher_name ?? '',
    });

    // function to trigger save or update data
    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault(); // Prevent the default form submission behavior

        if (publisher) {
            form.put(route('publishers.update', publisher.id));
            return;
        }
        form.post(route('publishers.store'));
    }

    return (
        <form onSubmit={submit} className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="publisher_name">Publisher Name</Label>
                <Input
                    id="publisher_name"
                    name="publisher_name"
                    type="text"
                    required
                    value={form.data.publisher_name}
                    onChange={(event) => form.setData('publisher_name', event.target.value)}
                    placeholder="Enter publisher name"
                    maxLength={255}
                    aria-invalid={Boolean(form.errors.publisher_name)}
                    disabled={form.processing}
                ></Input>
                {form.errors.publisher_name && <p className="text-destructive text-sm">{form.errors.publisher_name}</p>}
                <div className="flex items-center justify-end gap-2">
                    <Button variant="default" disabled={form.processing}>
                        {form.processing ? 'Saving...' : isEditing ? 'Update Publisher' : 'Create Publisher'}
                    </Button>
                    <Button variant="outline" size="lg" asChild>
                        <Link href={route('publishers.index')}>Cancel</Link>
                    </Button>
                </div>
            </div>
        </form>
    );
}

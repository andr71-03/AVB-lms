import SearchableSelect from '@/components/searchable-select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type Props = {
    author?: { id: number; name: string; publisher_id: number | null };
    publishers: { id: number; publisher_name: string }[];
};

export default function AuthorForm({ author, publishers }: Props) {
    const form = useForm({
        name: author?.name ?? '',
        publisher_id: author?.publisher_id ? String(author.publisher_id) : '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (author) {
            form.put(route('authors.update', author.id));
        } else {
            form.post(route('authors.store'));
        }
    }

    return (
        <form onSubmit={submit} className="max-w-2xl space-y-5">
            <div className="grid gap-2">
                <Label htmlFor="name">Author name</Label>
                <Input
                    id="name"
                    value={form.data.name}
                    onChange={(event) => form.setData('name', event.target.value)}
                    required
                    disabled={form.processing}
                />
                {form.errors.name && <p className="text-destructive text-sm">{form.errors.name}</p>}
            </div>
            <div className="grid gap-2">
                <Label htmlFor="publisher_id">Publisher (optional)</Label>
                <SearchableSelect
                    id="publisher_id"
                    value={form.data.publisher_id}
                    onValueChange={(value) => form.setData('publisher_id', value)}
                    options={publishers.map((publisher) => ({ id: publisher.id, label: publisher.publisher_name }))}
                    placeholder="No publisher"
                    disabled={form.processing}
                    invalid={Boolean(form.errors.publisher_id)}
                />
                {form.errors.publisher_id && <p className="text-destructive text-sm">{form.errors.publisher_id}</p>}
            </div>
            <div className="flex justify-end gap-2">
                <Button type="submit" disabled={form.processing}>
                    {form.processing ? 'Saving...' : author ? 'Update Author' : 'Create Author'}
                </Button>
                <Button variant="outline" asChild>
                    <Link href={route('authors.index')}>Cancel</Link>
                </Button>
            </div>
        </form>
    );
}

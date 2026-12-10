import SearchableSelect from '@/components/searchable-select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type Option = { id: number; label: string };
type Field = {
    name: string;
    label: string;
    type?: 'text' | 'number' | 'select';
    required?: boolean;
    options?: Option[];
};

type Props = {
    values: Record<string, string>;
    fields: Field[];
    indexUrl: string;
    storeUrl: string;
    updateUrl?: string;
};

export default function ResourceForm({ values, fields, indexUrl, storeUrl, updateUrl }: Props) {
    const form = useForm<Record<string, string>>(values);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (updateUrl) {
            form.put(updateUrl);
        } else {
            form.post(storeUrl);
        }
    }

    return (
        <form onSubmit={submit} className="max-w-2xl space-y-5">
            {fields.map((field) => (
                <div key={field.name} className="grid gap-2">
                    <Label htmlFor={field.name}>{field.label}</Label>
                    {field.type === 'select' ? (
                        <SearchableSelect
                            id={field.name}
                            value={form.data[field.name] ?? ''}
                            onValueChange={(value) => form.setData(field.name, value)}
                            options={field.options ?? []}
                            placeholder={`Select ${field.label.toLowerCase()}`}
                            required={field.required ?? true}
                            disabled={form.processing}
                            invalid={Boolean(form.errors[field.name])}
                        />
                    ) : (
                        <Input
                            id={field.name}
                            type={field.type ?? 'text'}
                            min={field.type === 'number' ? '0' : undefined}
                            step={field.type === 'number' ? '0.01' : undefined}
                            value={form.data[field.name] ?? ''}
                            onChange={(event) => form.setData(field.name, event.target.value)}
                            required={field.required ?? true}
                            disabled={form.processing}
                        />
                    )}
                    {form.errors[field.name] && <p className="text-destructive text-sm">{form.errors[field.name]}</p>}
                </div>
            ))}
            <div className="flex justify-end gap-2">
                <Button type="submit" disabled={form.processing}>
                    {form.processing ? 'Saving...' : updateUrl ? 'Update' : 'Create'}
                </Button>
                <Button variant="outline" asChild>
                    <Link href={indexUrl}>Cancel</Link>
                </Button>
            </div>
        </form>
    );
}

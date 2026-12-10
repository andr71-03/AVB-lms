import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';

type DetailField = {
    label: string;
    value?: string | null;
    href?: string | null;
    links?: { label: string; href: string }[];
};

type Props = {
    title: string;
    resourceName: string;
    backUrl: string;
    showUrl: string;
    editUrl: string;
    fields: DetailField[];
};

export default function ResourceDetailPage({ title, resourceName, backUrl, showUrl, editUrl, fields }: Props) {
    const breadcrumbs = [
        { title: resourceName, href: backUrl },
        { title, href: showUrl },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={title} />
            <main className="mx-auto w-full max-w-4xl space-y-6 p-4 md:p-6">
                <header className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                        <p className="text-muted-foreground mt-1 text-sm">Details for this {resourceName.toLowerCase()} record.</p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link href={backUrl}>Back to {resourceName}</Link>
                        </Button>
                        <Button asChild>
                            <Link href={editUrl}>Edit</Link>
                        </Button>
                    </div>
                </header>

                <dl className="border-border bg-card grid gap-0 overflow-hidden rounded-xl border sm:grid-cols-2">
                    {fields.map((field) => (
                        <div key={field.label} className="border-border border-b p-4 last:border-b-0 sm:odd:border-r">
                            <dt className="text-muted-foreground text-sm">{field.label}</dt>
                            <dd className="mt-1 text-sm font-medium break-words whitespace-pre-wrap">
                                {field.value && field.href ? (
                                    <Link href={field.href} className="text-primary hover:underline">
                                        {field.value}
                                    </Link>
                                ) : (
                                    field.value || (field.links?.length ? null : 'Not provided')
                                )}
                                {field.links && field.links.length > 0 && (
                                    <ul className="mt-2 space-y-1">
                                        {field.links.map((link) => (
                                            <li key={link.href}>
                                                <Link href={link.href} className="text-primary hover:underline">
                                                    {link.label}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </dd>
                        </div>
                    ))}
                </dl>
            </main>
        </AppLayout>
    );
}

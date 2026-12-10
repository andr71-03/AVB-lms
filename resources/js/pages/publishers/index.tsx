import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

// Component
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

// DTO - data transfer object
import type { PaginatedData, Publisher } from '@/types/models';

// Types
type Props = {
    publishers: PaginatedData<Publisher>;
    filters: {
        search: string;
    };
};

function paginationLabel(label: string): string {
    return label.replace(/&laquo;|&raquo;/g, '').trim();
}

export default function PublishersIndex({ publishers, filters }: Props) {
    const [search, setSearch] = useState(filters.search);

    function searchHandler(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.get(
            route('publishers.index'),
            {
                search: search,
            },
            {
                preserveState: true,
                replace: true,
            },
        );
    }

    function deletePublisher(publisher: Publisher) {
        if (!window.confirm('Are you sure you want to delete publisher?')) {
            return;
        }

        router.delete(route('publishers.destroy', publisher.id), {
            onError: (errors) => {
                if (errors.publisher) {
                    window.alert(errors.publisher);
                }
            },
        });
    }

    return (
        <AppLayout>
            <Head title="Publishers" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight">Publishers</h1>

                        <p className="text-muted-foreground text-sm">Manage the publishers in your library.</p>
                    </div>

                    <Button asChild>
                        <Link href={route('publishers.create')}>Add Publisher</Link>
                    </Button>
                </div>

                <form onSubmit={searchHandler} className="flex items-center gap-2">
                    <Input type="text" placeholder="Search publishers..." value={search} onChange={(event) => setSearch(event.target.value)} />

                    <Button type="submit">Search</Button>

                    {filters.search && (
                        <Button variant="outline" asChild>
                            <Link href={route('publishers.index')}>Clear</Link>
                        </Button>
                    )}
                </form>

                <div className="overflow-hidden rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>No.</TableHead>
                                <TableHead>Publisher Name</TableHead>
                                <TableHead>Created At</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {publishers.data.length > 0 ? (
                                publishers.data.map((publisher, index) => (
                                    <TableRow key={publisher.id}>
                                        <TableCell>{(publishers.current_page - 1) * publishers.per_page + index + 1}</TableCell>

                                        <TableCell>{publisher.publisher_name}</TableCell>

                                        <TableCell>
                                            {publisher.created_at ? new Date(publisher.created_at).toLocaleDateString('en-GB') : ''}
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="sm" asChild>
                                                    <Link href={route('publishers.edit', publisher.id)}>Edit</Link>
                                                </Button>

                                                <Button variant="destructive" size="sm" onClick={() => deletePublisher(publisher)}>
                                                    Delete
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center">
                                        No publishers found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                    {publishers.links.map((link, index) => (
                        <Button
                            key={index}
                            variant={link.active ? 'default' : 'outline'}
                            size="sm"
                            disabled={!link.url}
                            onClick={() => {
                                if (link.url) {
                                    router.get(
                                        link.url,
                                        {},
                                        {
                                            preserveState: true,
                                            preserveScroll: true,
                                        },
                                    );
                                }
                            }}
                        >
                            {paginationLabel(link.label)}
                        </Button>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}

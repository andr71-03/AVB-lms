import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import type { PaginatedData } from '@/types/models';
import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

interface Publisher {
    id: number;
    publisher_name: string;
}

interface AuthorProfile {
    id: number;
    author_id: number;
    bio: string | null;
}

interface Book {
    id: number;
    title: string;
}

interface Author {
    id: number;
    name: string;
    publisher_id: number | null;
    publisher: Publisher | null;
    profile: AuthorProfile | null;
    books: Book[];
}

interface Props {
    authors: PaginatedData<Author>;
    filters: { search: string };
}

export default function Index({ authors, filters }: Props) {
    const [search, setSearch] = useState(filters.search);

    function searchHandler(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        router.get(route('authors.index'), { search }, { preserveState: true, replace: true });
    }

    function deleteAuthor(author: Author) {
        if (!window.confirm(`Delete "${author.name}"?`)) {
            return;
        }

        router.delete(route('authors.destroy', author.id), {
            onError: (errors) => {
                if (errors.author) {
                    window.alert(errors.author);
                }
            },
        });
    }

    return (
        <AppLayout>
            <Head title="Authors" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-bold tracking-tight">Authors</h1>

                        <p className="text-muted-foreground text-sm">Manage your authors.</p>
                    </div>
                    <Button asChild>
                        <Link href={route('authors.create')}>Add Author</Link>
                    </Button>
                </div>

                <form onSubmit={searchHandler} className="flex items-center gap-2">
                    <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search authors..." />
                    <Button type="submit">Search</Button>
                    {filters.search && (
                        <Button variant="outline" asChild>
                            <Link href={route('authors.index')}>Clear</Link>
                        </Button>
                    )}
                </form>

                {/* Authors Table */}
                <div className="bg-card text-card-foreground overflow-hidden rounded-2xl border shadow-sm">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>No.</TableHead>
                                <TableHead>Author</TableHead>
                                <TableHead>Publisher</TableHead>
                                <TableHead>Profile</TableHead>
                                <TableHead>Books</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {authors.data.length > 0 ? (
                                authors.data.map((author, index) => (
                                    <TableRow key={author.id}>
                                        <TableCell>{(authors.current_page - 1) * authors.per_page + index + 1}</TableCell>

                                        <TableCell className="font-medium">{author.name}</TableCell>

                                        <TableCell>{author.publisher?.publisher_name ?? 'N/A'}</TableCell>

                                        <TableCell className="max-w-xs">
                                            <span className="line-clamp-2">{author.profile?.bio ?? 'No profile'}</span>
                                        </TableCell>

                                        <TableCell>{author.books?.length ?? 0}</TableCell>
                                        <TableCell>
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="sm" asChild>
                                                    <Link href={route('authors.edit', author.id)}>Edit</Link>
                                                </Button>
                                                <Button variant="destructive" size="sm" onClick={() => deleteAuthor(author)}>
                                                    Delete
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-muted-foreground h-24 text-center">
                                        No results.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                    {authors.links.map((link, index) => (
                        <Button
                            key={index}
                            variant={link.active ? 'default' : 'outline'}
                            size="sm"
                            disabled={!link.url}
                            onClick={() => {
                                if (link.url) {
                                    router.get(link.url, {}, { preserveState: true, preserveScroll: true });
                                }
                            }}
                        >
                            {link.label.replace(/&laquo;|&raquo;/g, '').trim()}
                        </Button>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}

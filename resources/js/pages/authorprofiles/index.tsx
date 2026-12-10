import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

// Components
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { PaginatedData } from '@/types/models';

// Types
interface Author {
    id: number;
    name: string;
}

interface AuthorProfile {
    id: number;
    author_id: number;
    bio: string | null;
    author: Author | null;
}

interface Props {
    authorProfiles: PaginatedData<AuthorProfile>;
    filters: { search: string };
}

export default function AuthorProfilesIndex({ authorProfiles, filters }: Props) {
    const [search, setSearch] = useState(filters.search);

    function searchHandler(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        router.get(route('authorprofiles.index'), { search }, { preserveState: true, replace: true });
    }

    function deleteAuthorProfile(profile: AuthorProfile) {
        if (!window.confirm('Are you sure you want to delete this author profile?')) {
            return;
        }

        router.delete(route('authorprofiles.destroy', profile.id));
    }

    return (
        <AppLayout>
            <Head title="Author Profiles" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight">Author Profiles</h1>

                        <p className="text-muted-foreground text-sm">Manage your author profiles.</p>
                    </div>

                    <Button asChild>
                        <Link href={route('authorprofiles.create')}>Add Author Profile</Link>
                    </Button>
                </div>

                <form onSubmit={searchHandler} className="flex items-center gap-2">
                    <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search author profiles..." />
                    <Button type="submit">Search</Button>
                    {filters.search && (
                        <Button variant="outline" asChild>
                            <Link href={route('authorprofiles.index')}>Clear</Link>
                        </Button>
                    )}
                </form>

                {/* Author Profiles Table */}
                <div className="overflow-hidden rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>No.</TableHead>
                                <TableHead>Author</TableHead>
                                <TableHead>Bio</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {authorProfiles.data.length > 0 ? (
                                authorProfiles.data.map((profile, index) => (
                                    <TableRow key={profile.id}>
                                        <TableCell>{(authorProfiles.current_page - 1) * authorProfiles.per_page + index + 1}</TableCell>

                                        <TableCell>{profile.author?.name ?? 'No author'}</TableCell>

                                        <TableCell className="max-w-md">
                                            <span className="line-clamp-2">{profile.bio || 'No bio'}</span>
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="sm" asChild>
                                                    <Link href={route('authorprofiles.edit', profile.id)}>Edit</Link>
                                                </Button>

                                                <Button variant="destructive" size="sm" onClick={() => deleteAuthorProfile(profile)}>
                                                    Delete
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center">
                                        No author profiles found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                    {authorProfiles.links.map((link, index) => (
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

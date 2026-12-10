import BookCover from '@/components/book-cover';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import type { PaginatedData } from '@/types/models';
import { Head, Link, router } from '@inertiajs/react';
import { BookOpen, Pencil, Upload } from 'lucide-react';

type UploadedBook = {
    id: number;
    title: string;
    author_name: string | null;
    publisher_name: string | null;
    genres: string[];
    description: string | null;
    image: string | null;
    created_at: string;
};

type Props = {
    books: PaginatedData<UploadedBook>;
};

export default function MyUploads({ books }: Props) {
    const breadcrumbs = [{ title: 'My uploads', href: route('my-books.index') }];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="My uploads" />
            <main className="mx-auto flex w-full max-w-5xl flex-col gap-5 p-3 md:p-5">
                <header className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">My uploads</h1>
                        <p className="text-muted-foreground mt-1 text-sm">Manage and read the books you have shared.</p>
                    </div>
                    <Button asChild>
                        <Link href={route('my-books.create')}>
                            <Upload aria-hidden="true" />
                            Upload a book
                        </Link>
                    </Button>
                </header>

                {books.data.length ? (
                    <div className="grid gap-2">
                        {books.data.map((book) => (
                            <article key={book.id} className="border-border bg-card flex flex-wrap items-center gap-3 rounded-xl border p-3 sm:p-4">
                                <BookCover title={book.title} image={book.image} className="w-16 shrink-0 rounded-md shadow-sm" />
                                <div className="min-w-0 flex-1">
                                    <h2 className="truncate text-base font-semibold">{book.title}</h2>
                                    <p className="text-muted-foreground mt-1 text-xs">
                                        {book.author_name ? `By ${book.author_name} · ` : ''}
                                        {book.publisher_name ? `Published by ${book.publisher_name} · ` : ''}
                                        Uploaded {new Date(book.created_at).toLocaleDateString()}
                                    </p>
                                    {book.description && <p className="text-muted-foreground mt-1.5 line-clamp-2 text-xs">{book.description}</p>}
                                    {book.genres.length > 0 && (
                                        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Book genres">
                                            {book.genres.map((genre) => (
                                                <li
                                                    key={genre}
                                                    className="bg-primary/10 text-primary rounded-full px-2 py-0.5 text-[11px] font-medium"
                                                >
                                                    {genre}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                                <div className="ml-auto flex flex-wrap gap-2">
                                    <Button size="sm" variant="outline" asChild>
                                        <Link href={route('catalog.books.show', book.id)}>
                                            <BookOpen aria-hidden="true" />
                                            Open book
                                        </Link>
                                    </Button>
                                    <Button size="sm" asChild>
                                        <Link href={route('my-books.edit', book.id)}>
                                            <Pencil aria-hidden="true" />
                                            Edit
                                        </Link>
                                    </Button>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="border-border bg-card rounded-xl border border-dashed p-10 text-center">
                        <p className="text-muted-foreground">You have not uploaded any books yet.</p>
                        <Button className="mt-4" asChild>
                            <Link href={route('my-books.create')}>Upload your first book</Link>
                        </Button>
                    </div>
                )}

                <div className="flex flex-wrap justify-center gap-2">
                    {books.links.map((link, index) => (
                        <Button
                            key={index}
                            variant={link.active ? 'default' : 'outline'}
                            size="sm"
                            disabled={!link.url}
                            onClick={() => link.url && router.get(link.url, {}, { preserveScroll: true })}
                        >
                            {link.label.replace(/&laquo;|&raquo;/g, '').trim()}
                        </Button>
                    ))}
                </div>
            </main>
        </AppLayout>
    );
}

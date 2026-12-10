import BookCover from '@/components/book-cover';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import type { Book, PaginatedData } from '@/types/models';
import { Head, Link, router } from '@inertiajs/react';
import { BookOpen, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';

type Props = {
    books: PaginatedData<Book>;
    filters: { search: string };
};

function paginationLabel(label: string) {
    return label.replace(/&laquo;|&raquo;/g, '').trim();
}

export default function BookIndex({ books, filters }: Props) {
    const [search, setSearch] = useState(filters.search);
    const [bookToDelete, setBookToDelete] = useState<Book | null>(null);

    function searchHandler(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        router.get(route('books.index'), { search }, { preserveState: true, replace: true });
    }

    function deleteBook() {
        if (!bookToDelete) return;

        router.delete(route('books.destroy', bookToDelete.id), {
            onSuccess: () => setBookToDelete(null),
        });
    }

    return (
        <AppLayout>
            <Head title="Books" />
            <main className="mx-auto flex w-full max-w-7xl flex-col gap-5 p-4 md:p-6">
                <header className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Your collection</p>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight">Books</h1>
                        <p className="text-muted-foreground mt-1 text-sm">Browse and manage the books in your library.</p>
                    </div>
                    <Button asChild>
                        <Link href={route('books.create')}>
                            <Plus aria-hidden="true" />
                            Add book
                        </Link>
                    </Button>
                </header>
                <form onSubmit={searchHandler} className="flex w-full gap-2" role="search">
                    <label className="sr-only" htmlFor="book-search">
                        Search books
                    </label>
                    <Input
                        id="book-search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search books..."
                        className="min-w-0 flex-1"
                    />
                    <Button type="submit">
                        <Search aria-hidden="true" />
                        Search
                    </Button>
                    {filters.search && (
                        <Button variant="outline" asChild>
                            <Link href={route('books.index')}>Clear</Link>
                        </Button>
                    )}
                </form>
                {books.data.length ? (
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {books.data.map((book) => (
                            <article
                                key={book.id}
                                className="border-border bg-card flex min-w-0 gap-4 rounded-2xl border p-3 shadow-sm transition hover:shadow-md"
                            >
                                <Link
                                    href={route('catalog.books.show', book.id)}
                                    aria-label={`View ${book.title}`}
                                    className="size-24 shrink-0 overflow-hidden rounded-xl sm:size-28"
                                >
                                    <BookCover title={book.title} image={book.image} className="size-full" />
                                </Link>
                                <div className="flex min-w-0 flex-1 flex-col">
                                    <div className="min-w-0 flex-1">
                                        <Link href={route('catalog.books.show', book.id)} className="hover:text-primary">
                                            <h2 className="line-clamp-2 font-semibold">{book.title}</h2>
                                        </Link>
                                        <p className="text-muted-foreground mt-1 truncate text-sm">
                                            {book.author?.name ?? book.author_name ?? 'Unknown author'}
                                        </p>
                                        <p className="text-muted-foreground mt-1 truncate text-xs">
                                            {book.publisher?.publisher_name ?? 'No publisher'}
                                        </p>
                                    </div>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={route('books.edit', book.id)}>
                                                <Pencil aria-hidden="true" />
                                                Edit
                                            </Link>
                                        </Button>
                                        <Button variant="destructive" size="sm" onClick={() => setBookToDelete(book)}>
                                            <Trash2 aria-hidden="true" />
                                            Delete
                                        </Button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="border-border bg-card rounded-2xl border border-dashed p-8 text-center">
                        <BookOpen className="text-muted-foreground mx-auto size-8" aria-hidden="true" />
                        <p className="mt-3 font-medium">No books found</p>
                        <p className="text-muted-foreground mt-1 text-sm">Add a book or adjust your search.</p>
                    </div>
                )}
                <div className="flex flex-wrap items-center justify-center gap-2">
                    {books.links.map((link, index) => (
                        <Button
                            key={index}
                            variant={link.active ? 'default' : 'outline'}
                            size="sm"
                            disabled={!link.url}
                            onClick={() => link.url && router.get(link.url, {}, { preserveState: true, preserveScroll: true })}
                        >
                            {paginationLabel(link.label)}
                        </Button>
                    ))}
                </div>
            </main>
            <Dialog open={bookToDelete !== null} onOpenChange={(open) => !open && setBookToDelete(null)}>
                <DialogContent>
                    <DialogTitle>Delete book?</DialogTitle>
                    <DialogDescription>Are you sure you want to delete “{bookToDelete?.title}”? This action cannot be undone.</DialogDescription>
                    <DialogFooter>
                        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
                        <Button variant="destructive" onClick={deleteBook}>
                            Delete book
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}

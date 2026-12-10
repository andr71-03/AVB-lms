import BookCover from '@/components/book-cover';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import type { PaginatedData } from '@/types/models';
import { Head, Link, router } from '@inertiajs/react';
import { BookOpen, Check, LibraryBig, Star } from 'lucide-react';

type CatalogBook = {
    id: number;
    title: string;
    author: string | null;
    genres: string[];
    image: string | null;
    rating: number | null;
    reviewCount: number;
    isSaved: boolean;
    isRead: boolean;
};

type Props = {
    books: PaginatedData<CatalogBook>;
};

export default function CatalogIndex({ books }: Props) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Browse books', href: route('catalog.index') }]}>
            <Head title="Browse books" />
            <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 p-3 md:p-5">
                <header className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <p className="text-primary text-xs font-semibold tracking-wide uppercase">AVB Library</p>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Browse books</h1>
                        <p className="text-muted-foreground mt-1 text-sm">Explore the collection and open a book to read or save it.</p>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                        <Link href={route('library.index')}>
                            <LibraryBig aria-hidden="true" />
                            My saved books
                        </Link>
                    </Button>
                </header>

                {books.data.length ? (
                    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {books.data.map((book) => (
                            <li key={book.id} className="min-w-0">
                                <article className="border-border bg-card flex h-full flex-col overflow-hidden rounded-xl border shadow-sm">
                                    <Link href={route('catalog.books.show', book.id)} aria-label={`View ${book.title}`}>
                                        <BookCover title={book.title} image={book.image} className="w-full" />
                                    </Link>
                                    <div className="flex flex-1 flex-col p-3">
                                        <div className="flex items-start justify-between gap-2">
                                            <Link
                                                href={route('catalog.books.show', book.id)}
                                                className="min-w-0 leading-5 font-semibold hover:underline"
                                            >
                                                <h2 className="line-clamp-2 text-sm">{book.title}</h2>
                                            </Link>
                                            {(book.isRead || book.isSaved) && (
                                                <span className="text-primary flex shrink-0 items-center gap-1 text-[10px] font-medium">
                                                    {book.isRead && <Check className="size-3" aria-label="Already read" />}
                                                    {book.isSaved && <LibraryBig className="size-3" aria-label="Saved to library" />}
                                                    <span className="sr-only">
                                                        {book.isRead ? 'Already read. ' : ''}
                                                        {book.isSaved ? 'Saved to library.' : ''}
                                                    </span>
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-muted-foreground mt-1 truncate text-xs">{book.author ?? 'Author not listed'}</p>
                                        {book.genres.length > 0 && (
                                            <p className="text-primary mt-2 truncate text-[11px] font-medium">
                                                {book.genres.slice(0, 3).join(' · ')}
                                            </p>
                                        )}
                                        <div className="text-muted-foreground mt-auto flex items-center gap-1 pt-2 text-xs">
                                            <Star className="size-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                                            <span>{book.rating === null ? 'No rating' : book.rating.toFixed(1)}</span>
                                            <span>({book.reviewCount})</span>
                                        </div>
                                        <Button size="sm" variant="outline" className="mt-3 w-full" asChild>
                                            <Link href={route('catalog.books.show', book.id)}>
                                                <BookOpen aria-hidden="true" />
                                                View book
                                            </Link>
                                        </Button>
                                    </div>
                                </article>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="border-border bg-card rounded-xl border border-dashed p-6 text-center">
                        <p className="font-medium">No books have been added yet.</p>
                        <p className="text-muted-foreground mt-1 text-sm">Check back later for new titles.</p>
                    </div>
                )}

                {books.last_page > 1 && (
                    <nav className="flex flex-wrap justify-center gap-2" aria-label="Catalog pages">
                        {books.links.map((link, index) => (
                            <Button
                                key={index}
                                size="sm"
                                variant={link.active ? 'default' : 'outline'}
                                disabled={!link.url}
                                onClick={() => link.url && router.get(link.url, {}, { preserveScroll: true })}
                            >
                                {link.label.replace(/&laquo;|&raquo;/g, '').trim()}
                            </Button>
                        ))}
                    </nav>
                )}
            </main>
        </AppLayout>
    );
}

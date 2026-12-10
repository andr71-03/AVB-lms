import BookCover from '@/components/book-cover';
import BookTrackingActions from '@/components/book-tracking-actions';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import type { PaginatedData } from '@/types/models';
import { Head, Link, router } from '@inertiajs/react';
import { BookOpen, Check, Clock3 } from 'lucide-react';

type HistoryBook = {
    id: number;
    title: string;
    author: string | null;
    genres: string[];
    image: string | null;
    rating: number | null;
    reviewCount: number;
    isSaved: boolean;
    savedAt: string | null;
    isRead: boolean;
    readAt: string | null;
    firstOpenedAt: string | null;
    lastOpenedAt: string | null;
    readCount: number;
};

type Props = {
    books: PaginatedData<HistoryBook>;
};

export default function ReadingHistoryIndex({ books }: Props) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Reading history', href: route('reading-history.index') }]}>
            <Head title="Reading history" />
            <main className="mx-auto flex w-full max-w-5xl flex-col gap-5 p-3 md:p-5">
                <header className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <p className="text-primary flex items-center gap-2 text-xs font-semibold tracking-wide uppercase">
                            <Clock3 className="size-4" aria-hidden="true" />
                            Your reading activity
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Reading history</h1>
                        <p className="text-muted-foreground mt-1 text-sm">Books you have opened to read or marked as already read.</p>
                    </div>
                    <Button size="sm" variant="outline" asChild>
                        <Link href={route('catalog.index')}>
                            <BookOpen aria-hidden="true" />
                            Browse books
                        </Link>
                    </Button>
                </header>

                {books.data.length ? (
                    <ul className="grid gap-2">
                        {books.data.map((book) => (
                            <li key={book.id}>
                                <article className="border-border bg-card flex flex-col gap-3 rounded-xl border p-3 shadow-sm sm:flex-row sm:items-center">
                                    <BookCover title={book.title} image={book.image} className="w-14 shrink-0 rounded-md" />
                                    <div className="min-w-0 flex-1">
                                        <Link href={route('catalog.books.show', book.id)} className="font-semibold hover:underline">
                                            <h2 className="truncate text-sm">{book.title}</h2>
                                        </Link>
                                        <p className="text-muted-foreground mt-0.5 truncate text-xs">{book.author ?? 'Author not listed'}</p>
                                        <div className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-2 text-xs">
                                            {book.lastOpenedAt && (
                                                <time dateTime={book.lastOpenedAt}>Opened {new Date(book.lastOpenedAt).toLocaleDateString()}</time>
                                            )}
                                            {book.readAt && (
                                                <span className="text-primary inline-flex items-center gap-1">
                                                    <Check className="size-3" aria-hidden="true" />
                                                    Marked read {new Date(book.readAt).toLocaleDateString()}
                                                </span>
                                            )}
                                            {book.readCount > 0 && (
                                                <span>
                                                    {book.readCount} {book.readCount === 1 ? 'visit' : 'visits'}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <BookTrackingActions bookId={book.id} isRead={book.isRead} isSaved={book.isSaved} />
                                </article>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="border-border bg-card rounded-xl border border-dashed p-7 text-center">
                        <Clock3 className="text-muted-foreground mx-auto size-7" aria-hidden="true" />
                        <p className="mt-2 font-medium">No reading history yet.</p>
                        <p className="text-muted-foreground mt-1 text-sm">Open any book to start keeping track of your reading.</p>
                        <Button size="sm" className="mt-3" asChild>
                            <Link href={route('catalog.index')}>Browse books</Link>
                        </Button>
                    </div>
                )}

                {books.last_page > 1 && (
                    <nav className="flex flex-wrap justify-center gap-2" aria-label="Reading history pages">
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

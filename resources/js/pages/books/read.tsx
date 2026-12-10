import BookTrackingActions from '@/components/book-tracking-actions';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

type Props = {
    book: {
        id: number;
        title: string;
        author: string | null;
        content: string;
    };
    isRead: boolean;
    isSaved: boolean;
};

export default function BookRead({ book, isRead, isSaved }: Props) {
    const [pages, setPages] = useState([book.content]);
    const [pageIndex, setPageIndex] = useState(0);
    const pageContentRef = useRef<HTMLDivElement>(null);
    const measureRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const pageContent = pageContentRef.current;
        if (!pageContent) return;

        const tokens = book.content.match(/\S+|\s+/g) ?? [];

        function paginate() {
            const pageContent = pageContentRef.current;
            const measureContent = measureRef.current;

            if (!pageContent || !measureContent) return;

            const pageHeight = pageContent.clientHeight;
            const pageWidth = pageContent.clientWidth;
            if (!pageHeight || !pageWidth) return;

            measureContent.style.width = `${pageWidth}px`;
            const nextPages: string[] = [];
            let start = 0;

            while (start < tokens.length) {
                let low = start + 1;
                let high = tokens.length;
                let end = start;

                while (low <= high) {
                    const middle = Math.floor((low + high) / 2);
                    measureContent.textContent = tokens.slice(start, middle).join('');

                    if (measureContent.scrollHeight <= pageHeight) {
                        end = middle;
                        low = middle + 1;
                    } else {
                        high = middle - 1;
                    }
                }

                if (end === start) end = start + 1;
                nextPages.push(tokens.slice(start, end).join(''));
                start = end;
            }

            const result = nextPages.length ? nextPages : [book.content];
            setPages(result);
            setPageIndex((current) => Math.min(current, result.length - 1));
        }

        paginate();
        const observer = new ResizeObserver(paginate);
        observer.observe(pageContent);

        return () => observer.disconnect();
    }, [book.content]);

    const breadcrumbs = [
        { title: 'Browse books', href: route('catalog.index') },
        { title: book.title, href: route('catalog.books.show', book.id) },
        { title: 'Read', href: route('catalog.books.read', book.id) },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Read ${book.title}`} />
            <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 p-3 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <Button variant="outline" size="sm" asChild>
                        <Link href={route('catalog.books.show', book.id)}>
                            <ArrowLeft aria-hidden="true" />
                            Back to book details
                        </Link>
                    </Button>
                    <BookTrackingActions bookId={book.id} isRead={isRead} isSaved={isSaved} />
                </div>

                <section className="border-border bg-card overflow-hidden rounded-xl border shadow-md">
                    <header className="border-border bg-muted/40 border-b px-4 py-4 sm:px-6">
                        <p className="text-primary text-[11px] font-semibold tracking-[0.16em] uppercase">AVB Library · Reader</p>
                        <h1 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">{book.title}</h1>
                        {book.author && <p className="text-muted-foreground mt-1 text-sm">By {book.author}</p>}
                    </header>

                    <div className="bg-muted/20 p-3 sm:p-5">
                        <article className="border-border bg-background mx-auto max-w-2xl rounded-lg border p-4 shadow-sm sm:p-6">
                            <div
                                ref={pageContentRef}
                                className="h-[min(55vh,40rem)] min-h-64 overflow-hidden font-serif text-base leading-7 break-words whitespace-pre-wrap sm:text-lg sm:leading-8"
                                aria-live="polite"
                            >
                                {pages[pageIndex]}
                            </div>
                            <div
                                ref={measureRef}
                                aria-hidden="true"
                                className="pointer-events-none invisible fixed top-0 -left-[10000px] font-serif text-base leading-7 break-words whitespace-pre-wrap sm:text-lg sm:leading-8"
                            />
                            <footer className="border-border text-muted-foreground mt-6 flex items-center justify-between border-t pt-4 text-sm">
                                <span>Page {pageIndex + 1}</span>
                                <span>
                                    {pages.length} {pages.length === 1 ? 'page' : 'pages'}
                                </span>
                            </footer>
                        </article>
                    </div>

                    <nav className="flex items-center justify-center gap-3 px-4 py-4" aria-label="Book pages">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setPageIndex((current) => Math.max(0, current - 1))}
                            disabled={pageIndex === 0}
                        >
                            <ChevronLeft aria-hidden="true" />
                            Previous
                        </Button>
                        <span className="text-muted-foreground min-w-20 text-center text-sm" aria-live="polite">
                            {pageIndex + 1} / {pages.length}
                        </span>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setPageIndex((current) => Math.min(pages.length - 1, current + 1))}
                            disabled={pageIndex >= pages.length - 1}
                        >
                            Next
                            <ChevronRight aria-hidden="true" />
                        </Button>
                    </nav>
                </section>
            </main>
        </AppLayout>
    );
}

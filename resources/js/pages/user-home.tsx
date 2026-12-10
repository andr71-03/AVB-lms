import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, BookCopy, BookOpen, Clock3, Flame, Sparkles, Star, Upload } from 'lucide-react';

type HomeBook = {
    id: number;
    title: string;
    author: string | null;
    genres: string[];
    image: string | null;
    rating: number | null;
    reviewCount: number;
    readCount: number;
    href: string;
};

type Props = {
    userName: string;
    stats: {
        books: number;
        reviews: number;
        genres: number;
    };
    recommendedBooks: HomeBook[];
    popularBooks: HomeBook[];
    newArrivals: HomeBook[];
};

function BookCard({ book }: { book: HomeBook }) {
    return (
        <article className="overflow-hidden rounded-xl border border-[#eadfd2] bg-white shadow-[0_4px_14px_rgba(73,49,39,0.05)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(73,49,39,0.1)]">
            <Link href={book.href} className="bg-muted block aspect-[3/2] overflow-hidden" aria-label={`View ${book.title}`}>
                {book.image ? (
                    <img src={book.image} alt={`Cover of ${book.title}`} loading="lazy" className="size-full object-cover" />
                ) : (
                    <div className="from-primary/15 via-primary/5 text-primary flex size-full items-center justify-center bg-gradient-to-br to-transparent">
                        <BookOpen className="size-12 opacity-70" aria-hidden="true" />
                    </div>
                )}
            </Link>
            <div className="p-3">
                {book.genres.length > 0 && (
                    <p className="text-primary mb-2 truncate text-xs font-semibold tracking-wide uppercase">{book.genres.slice(0, 2).join(' · ')}</p>
                )}
                <Link href={book.href} className="hover:text-primary focus-visible:text-primary">
                    <h3 className="line-clamp-2 min-h-10 text-sm font-semibold">{book.title}</h3>
                </Link>
                <p className="text-muted-foreground mt-1 truncate text-xs">{book.author ? `by ${book.author}` : 'Independent author'}</p>
                <div className="text-muted-foreground mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs">
                    <Star className="size-3.5 text-amber-500" fill="currentColor" aria-hidden="true" />
                    <span>{book.rating === null ? 'New' : book.rating.toFixed(1)}</span>
                    <span>({book.reviewCount} reviews)</span>
                    <span aria-label={`${book.readCount} reader opens`}>· {book.readCount} reads</span>
                </div>
            </div>
        </article>
    );
}

function BookSection({
    id,
    title,
    description,
    books,
    Icon,
}: {
    id: string;
    title: string;
    description: string;
    books: HomeBook[];
    Icon: LucideIcon;
}) {
    return (
        <section id={id} className="scroll-mt-8 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <div className="text-primary flex items-center gap-2 text-sm font-semibold">
                        <Icon className="size-4" aria-hidden="true" />
                        <span>Discover</span>
                    </div>
                    <h2 className="mt-1 text-xl font-semibold tracking-tight">{title}</h2>
                    <p className="text-muted-foreground mt-1 text-sm">{description}</p>
                </div>
                <Button variant="ghost" asChild>
                    <Link href={route('catalog.index')}>
                        Browse library <ArrowRight aria-hidden="true" />
                    </Link>
                </Button>
            </div>
            {books.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                    {books.map((book) => (
                        <BookCard key={`${id}-${book.id}`} book={book} />
                    ))}
                </div>
            ) : (
                <div className="border-border bg-card rounded-xl border border-dashed p-6 text-center">
                    <BookOpen className="text-muted-foreground mx-auto size-8" aria-hidden="true" />
                    <p className="mt-3 font-medium">Books are on their way</p>
                    <p className="text-muted-foreground mt-1 text-sm">Browse the collection or share a book of your own.</p>
                    <Button variant="outline" className="mt-4" asChild>
                        <Link href={route('catalog.index')}>Browse books</Link>
                    </Button>
                </div>
            )}
        </section>
    );
}

export default function UserHome({ userName, stats, recommendedBooks, popularBooks, newArrivals }: Props) {
    const breadcrumbs = [{ title: 'Home', href: route('dashboard') }];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Home" />
            <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 bg-[#f7f3ed] p-3 text-[#30251f] md:gap-10 md:p-6">
                <section className="relative overflow-hidden rounded-2xl bg-[#493127] p-5 text-white shadow-[0_12px_34px_rgba(73,49,39,0.14)] sm:p-8 lg:p-10">
                    <div className="pointer-events-none absolute -top-24 -right-10 size-72 rounded-full border-[42px] border-[#d8ad7d]/10" />
                    <div className="pointer-events-none absolute right-1/3 -bottom-32 size-64 rounded-full bg-[#d7a86f]/10 blur-3xl" />
                    <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
                        <div>
                            <p className="flex items-center gap-2 text-sm font-medium text-[#ddb58e]">
                                <Sparkles className="size-4" aria-hidden="true" />
                                YOUR LIBRARY, YOUR NEXT ADVENTURE
                            </p>
                            <h1 className="mt-4 max-w-xl text-3xl leading-tight font-bold tracking-tight sm:text-5xl">Welcome back, {userName}.</h1>
                            <p className="mt-3 max-w-lg text-sm leading-6 text-[#f1dfce]/85">
                                Discover books, keep your own reading list, and track what you have already read.
                            </p>
                            <div className="mt-5 flex flex-wrap gap-2">
                                <Button variant="secondary" asChild>
                                    <Link href={route('catalog.index')}>
                                        <BookOpen aria-hidden="true" />
                                        Browse books
                                    </Link>
                                </Button>
                                <Button
                                    variant="outline"
                                    asChild
                                    className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
                                >
                                    <Link href={route('library.index')}>
                                        <BookCopy aria-hidden="true" />
                                        Saved books
                                    </Link>
                                </Button>
                                <Button
                                    variant="outline"
                                    asChild
                                    className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
                                >
                                    <Link href={route('reading-history.index')}>
                                        <Clock3 aria-hidden="true" />
                                        Reading history
                                    </Link>
                                </Button>
                                <Button
                                    variant="outline"
                                    asChild
                                    className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
                                >
                                    <Link href={route('my-books.create')}>
                                        <Upload aria-hidden="true" />
                                        Share a book
                                    </Link>
                                </Button>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 self-end lg:pl-8">
                            <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
                                <BookOpen className="size-5 text-[#e8c7a2]" aria-hidden="true" />
                                <p className="mt-4 text-2xl font-bold tabular-nums">{stats.books}</p>
                                <p className="mt-1 text-xs text-[#f1dfce]/75 sm:text-sm">Books to explore</p>
                            </div>
                            <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
                                <Star className="size-5 text-amber-200" aria-hidden="true" />
                                <p className="mt-4 text-2xl font-bold tabular-nums">{stats.reviews}</p>
                                <p className="mt-1 text-xs text-[#f1dfce]/75 sm:text-sm">Community reviews</p>
                            </div>
                            <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
                                <Flame className="size-5 text-[#f0bea1]" aria-hidden="true" />
                                <p className="mt-4 text-2xl font-bold tabular-nums">{stats.genres}</p>
                                <p className="mt-1 text-xs text-[#f1dfce]/75 sm:text-sm">Genres</p>
                            </div>
                        </div>
                    </div>
                </section>

                <BookSection
                    id="recommended"
                    title="Recommended for you"
                    description="Reader favorites and highly rated picks from across the library."
                    books={recommendedBooks}
                    Icon={Sparkles}
                />
                <BookSection
                    id="popular"
                    title="Popular with readers"
                    description="Books readers open most often, with reviews as a tie-breaker."
                    books={popularBooks}
                    Icon={Flame}
                />
                <BookSection
                    id="new-arrivals"
                    title="Freshly added"
                    description="New stories and ideas recently shared with the library."
                    books={newArrivals}
                    Icon={BookOpen}
                />
            </main>
        </AppLayout>
    );
}

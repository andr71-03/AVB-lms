import BookCover from '@/components/book-cover';
import BookTrackingActions from '@/components/book-tracking-actions';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, BookOpen, MessageSquareText, Pencil, Star } from 'lucide-react';
import type { FormEvent } from 'react';

type BookDetails = {
    id: number;
    title: string;
    isbn: string | null;
    description: string | null;
    image: string | null;
    author: string | null;
    authorId: number | null;
    publisher: string | null;
    publisherId: number | null;
    genres: { id: number; name: string }[];
    ownerId: number | null;
    reviews: { id: number; reviewer: string | null; stars: number; comment: string | null; createdAt: string | null }[];
    averageRating: number | null;
    reviewCount: number;
};

type Props = {
    book: BookDetails;
    isAdmin: boolean;
    editUrl: string | null;
    ownerEditUrl: string | null;
    isOwner: boolean;
    isSaved: boolean;
    isRead: boolean;
};

export default function BookShow({ book, isAdmin, editUrl, ownerEditUrl, isOwner, isSaved, isRead }: Props) {
    const reviewForm = useForm<{ stars: string; comment: string; review?: string }>({ stars: '5', comment: '' });
    const breadcrumbs = [
        { title: isAdmin ? 'Search' : 'Browse books', href: isAdmin ? route('search.index') : route('catalog.index') },
        { title: book.title, href: route('catalog.books.show', book.id) },
    ];
    const authorHref = book.author && isAdmin && book.authorId ? route('authors.show', book.authorId) : null;
    const publisherHref = book.publisher && isAdmin && book.publisherId ? route('publishers.show', book.publisherId) : null;

    function submitReview(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        reviewForm.post(route('catalog.books.reviews.store', book.id), {
            onSuccess: () => reviewForm.reset('comment'),
        });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={book.title} />
            <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-3 md:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <Button variant="outline" asChild>
                        <Link href={isAdmin ? route('search.index') : route('catalog.index')}>
                            <ArrowLeft aria-hidden="true" />
                            Back to browsing
                        </Link>
                    </Button>
                    <div className="flex flex-wrap items-center gap-2">
                        <Button asChild>
                            <Link href={route('catalog.books.read', book.id)}>
                                <BookOpen aria-hidden="true" />
                                Read
                            </Link>
                        </Button>
                        {!isOwner && (
                            <Button variant="outline" asChild>
                                <a href="#write-a-review">
                                    <MessageSquareText aria-hidden="true" />
                                    Review
                                </a>
                            </Button>
                        )}
                        {isAdmin && editUrl && (
                            <Button variant="outline" asChild>
                                <Link href={editUrl}>
                                    <Pencil aria-hidden="true" />
                                    Edit book
                                </Link>
                            </Button>
                        )}
                        {isOwner && ownerEditUrl && (
                            <Button variant="outline" asChild>
                                <Link href={ownerEditUrl}>
                                    <Pencil aria-hidden="true" />
                                    Edit book
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>
                <BookTrackingActions bookId={book.id} isRead={isRead} isSaved={isSaved} />

                <article className="border-border bg-card overflow-hidden rounded-xl border shadow-sm">
                    <div className="grid lg:grid-cols-[minmax(240px,0.8fr)_1.2fr]">
                        <div className="bg-primary/5 flex min-h-60 items-center justify-center p-4 sm:min-h-80">
                            <BookCover title={book.title} image={book.image} className="w-full max-w-56 rounded-lg shadow-lg" />
                        </div>

                        <div className="flex flex-col p-4 sm:p-6 lg:p-7">
                            <p className="text-primary text-xs font-semibold tracking-wide uppercase">AVB Library collection</p>
                            <h1 className="mt-2 text-2xl leading-tight font-bold tracking-tight sm:text-3xl">{book.title}</h1>
                            <p className="text-muted-foreground mt-2 text-base">
                                {book.author ? (
                                    <>
                                        By{' '}
                                        {authorHref ? (
                                            <Link href={authorHref} className="text-primary hover:underline">
                                                {book.author}
                                            </Link>
                                        ) : (
                                            book.author
                                        )}
                                    </>
                                ) : (
                                    'Author not listed'
                                )}
                            </p>

                            {book.averageRating !== null && (
                                <div className="mt-4 flex items-center gap-2" aria-label={`${book.averageRating} out of 5 stars`}>
                                    <Star className="size-5 fill-amber-400 text-amber-500" aria-hidden="true" />
                                    <span className="font-semibold">{book.averageRating}</span>
                                    <span className="text-muted-foreground text-sm">
                                        from {book.reviewCount} {book.reviewCount === 1 ? 'review' : 'reviews'}
                                    </span>
                                </div>
                            )}

                            {book.genres.length > 0 && (
                                <div className="mt-4 flex flex-wrap gap-1.5">
                                    {book.genres.map((genre) =>
                                        isAdmin ? (
                                            <Link
                                                key={genre.id}
                                                href={route('genres.show', genre.id)}
                                                className="bg-primary/10 text-primary rounded-full px-2.5 py-1 text-xs font-medium hover:underline"
                                            >
                                                {genre.name}
                                            </Link>
                                        ) : (
                                            <span key={genre.id} className="bg-primary/10 text-primary rounded-full px-2.5 py-1 text-xs font-medium">
                                                {genre.name}
                                            </span>
                                        ),
                                    )}
                                </div>
                            )}

                            {book.description && (
                                <section className="mt-5">
                                    <h2 className="text-base font-semibold">About this book</h2>
                                    <p className="text-muted-foreground mt-1.5 text-sm leading-6 whitespace-pre-line">{book.description}</p>
                                </section>
                            )}

                            <dl className="border-border mt-5 grid gap-3 border-t pt-4 text-sm sm:grid-cols-2">
                                {book.publisher && (
                                    <div>
                                        <dt className="text-muted-foreground">Publisher</dt>
                                        <dd className="mt-1 font-medium">
                                            {publisherHref ? (
                                                <Link href={publisherHref} className="text-primary hover:underline">
                                                    {book.publisher}
                                                </Link>
                                            ) : (
                                                book.publisher
                                            )}
                                        </dd>
                                    </div>
                                )}
                                {book.isbn && (
                                    <div>
                                        <dt className="text-muted-foreground">ISBN</dt>
                                        <dd className="mt-1 font-medium">{book.isbn}</dd>
                                    </div>
                                )}
                            </dl>
                        </div>
                    </div>
                </article>

                {!isOwner && (
                    <section id="write-a-review" className="border-border bg-card scroll-mt-6 rounded-xl border p-4">
                        <h2 className="text-base font-semibold">Leave a review</h2>
                        <form onSubmit={submitReview} className="mt-3 grid gap-3">
                            <div className="grid max-w-xs gap-2">
                                <label htmlFor="review-stars" className="text-sm font-medium">
                                    Rating
                                </label>
                                <select
                                    id="review-stars"
                                    value={reviewForm.data.stars}
                                    onChange={(event) => reviewForm.setData('stars', event.target.value)}
                                    className="border-input bg-background rounded-md border px-3 py-2 text-sm"
                                    disabled={reviewForm.processing}
                                >
                                    {[5, 4, 3, 2, 1].map((stars) => (
                                        <option key={stars} value={stars}>
                                            {stars} {stars === 1 ? 'star' : 'stars'}
                                        </option>
                                    ))}
                                </select>
                                {reviewForm.errors.stars && <p className="text-destructive text-sm">{reviewForm.errors.stars}</p>}
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="review-comment" className="text-sm font-medium">
                                    Comment (optional)
                                </label>
                                <textarea
                                    id="review-comment"
                                    rows={3}
                                    maxLength={5000}
                                    value={reviewForm.data.comment}
                                    onChange={(event) => reviewForm.setData('comment', event.target.value)}
                                    className="border-input bg-background rounded-md border px-3 py-2 text-sm"
                                    disabled={reviewForm.processing}
                                />
                                {reviewForm.errors.comment && <p className="text-destructive text-sm">{reviewForm.errors.comment}</p>}
                            </div>
                            {reviewForm.errors.review && <p className="text-destructive text-sm">{reviewForm.errors.review}</p>}
                            <Button type="submit" className="justify-self-start" disabled={reviewForm.processing}>
                                {reviewForm.processing ? 'Posting...' : 'Post review'}
                            </Button>
                        </form>
                    </section>
                )}

                <section className="space-y-4" aria-labelledby="book-reviews-heading">
                    <div>
                        <h2 id="book-reviews-heading" className="text-xl font-semibold tracking-tight">
                            Reader reviews
                        </h2>
                        <p className="text-muted-foreground mt-1 text-sm">Ratings and comments shared about this book.</p>
                    </div>
                    {book.reviews.length ? (
                        <ul className="grid gap-3">
                            {book.reviews.map((review) => (
                                <li key={review.id} className="border-border bg-card rounded-lg border p-3">
                                    <div className="flex items-center gap-2">
                                        <span className="text-amber-500" aria-label={`${review.stars} out of 5 stars`}>
                                            {'★'.repeat(review.stars)}
                                        </span>
                                        <span className="text-muted-foreground text-sm">{review.stars}/5</span>
                                        {review.reviewer && <span className="text-muted-foreground text-sm">by {review.reviewer}</span>}
                                        {review.createdAt && (
                                            <time dateTime={review.createdAt} className="text-muted-foreground ml-auto text-xs">
                                                {new Date(`${review.createdAt}T00:00:00`).toLocaleDateString()}
                                            </time>
                                        )}
                                    </div>
                                    {review.comment && <p className="text-muted-foreground mt-2 text-sm leading-6">{review.comment}</p>}
                                    {isAdmin && (
                                        <Link
                                            href={route('reviews.show', review.id)}
                                            className="text-primary mt-3 inline-block text-sm hover:underline"
                                        >
                                            View review details
                                        </Link>
                                    )}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="border-border bg-card text-muted-foreground rounded-lg border border-dashed p-4 text-center">
                            There are no reviews for this book yet.
                        </div>
                    )}
                </section>
            </main>
        </AppLayout>
    );
}

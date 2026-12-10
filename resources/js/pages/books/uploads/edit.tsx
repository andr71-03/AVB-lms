import BookCover from '@/components/book-cover';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, ImagePlus, Save } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';

type Props = {
    book: {
        id: number;
        title: string;
        description: string | null;
        publisher_name: string | null;
        genre_ids: number[];
        content: string;
        image: string | null;
    };
    genres: { id: number; genre_name: string }[];
};

export default function EditUploadedBook({ book, genres }: Props) {
    const form = useForm({
        title: book.title,
        description: book.description ?? '',
        publisher_name: book.publisher_name ?? '',
        genres: book.genre_ids,
        genres_present: true,
        content: book.content,
        image: null as File | null,
        image_url: '',
    });
    const genreError = Object.entries(form.errors).find(([key]) => key.startsWith('genres'))?.[1];
    const [coverPreview, setCoverPreview] = useState(book.image);
    const imageInput = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (form.data.image) {
            const previewUrl = URL.createObjectURL(form.data.image);
            setCoverPreview(previewUrl);

            return () => URL.revokeObjectURL(previewUrl);
        }

        setCoverPreview(form.data.image_url || book.image);
    }, [book.image, form.data.image, form.data.image_url]);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.transform((data) => ({ ...data, _method: 'patch' }));
        form.post(route('my-books.update', book.id), { forceFormData: true });
    }

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'My uploads', href: route('my-books.index') },
                { title: 'Edit book', href: route('my-books.edit', book.id) },
            ]}
        >
            <Head title={`Edit ${book.title}`} />
            <main className="mx-auto w-full max-w-4xl space-y-6 p-4 md:p-6">
                <Button variant="outline" asChild>
                    <Link href={route('my-books.index')}>
                        <ArrowLeft aria-hidden="true" />
                        My uploads
                    </Link>
                </Button>

                <section className="border-border from-card via-card to-primary/10 overflow-hidden rounded-2xl border bg-gradient-to-br shadow-sm">
                    <header className="border-border from-primary/10 border-b bg-gradient-to-r via-transparent to-transparent p-6 sm:p-8">
                        <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Your library contribution</p>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Edit your book</h1>
                        <p className="text-muted-foreground mt-2 text-sm">Update the details and manuscript readers see.</p>
                    </header>

                    <form onSubmit={submit} className="grid gap-6 p-6 sm:p-8">
                        <div className="grid gap-2">
                            <Label htmlFor="title">Book title</Label>
                            <Input
                                id="title"
                                value={form.data.title}
                                onChange={(event) => form.setData('title', event.target.value)}
                                required
                                maxLength={255}
                                disabled={form.processing}
                            />
                            {form.errors.title && <p className="text-destructive text-sm">{form.errors.title}</p>}
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="description">Short description (optional)</Label>
                            <Textarea
                                id="description"
                                rows={4}
                                maxLength={5000}
                                value={form.data.description}
                                onChange={(event) => form.setData('description', event.target.value)}
                                disabled={form.processing}
                                placeholder="A short introduction readers will see on the book page."
                            />
                            <p className="text-muted-foreground text-xs">This is separate from the manuscript content below.</p>
                            {form.errors.description && <p className="text-destructive text-sm">{form.errors.description}</p>}
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="publisher_name">Publisher (optional)</Label>
                            <Input
                                id="publisher_name"
                                value={form.data.publisher_name}
                                onChange={(event) => form.setData('publisher_name', event.target.value)}
                                maxLength={255}
                                disabled={form.processing}
                                placeholder="Enter the publisher name"
                            />
                            <p className="text-muted-foreground text-xs">If this publisher is new, it will be added to the library.</p>
                            {form.errors.publisher_name && <p className="text-destructive text-sm">{form.errors.publisher_name}</p>}
                        </div>

                        <fieldset className="grid gap-3">
                            <legend className="text-sm leading-none font-medium">Genres (optional)</legend>
                            <p className="text-muted-foreground text-sm">Choose the genres that best describe your book.</p>
                            {genres.length ? (
                                <div className="grid gap-2 sm:grid-cols-2">
                                    {genres.map((genre) => (
                                        <label
                                            key={genre.id}
                                            htmlFor={`upload-genre-${genre.id}`}
                                            className="border-border bg-background/70 flex items-center gap-3 rounded-lg border p-3 text-sm"
                                        >
                                            <Checkbox
                                                id={`upload-genre-${genre.id}`}
                                                checked={form.data.genres.includes(genre.id)}
                                                onCheckedChange={(checked) =>
                                                    form.setData(
                                                        'genres',
                                                        checked === true
                                                            ? [...form.data.genres, genre.id]
                                                            : form.data.genres.filter((id) => id !== genre.id),
                                                    )
                                                }
                                                disabled={form.processing}
                                            />
                                            {genre.genre_name}
                                        </label>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-muted-foreground text-sm">No genres are available yet.</p>
                            )}
                            {genreError && <p className="text-destructive text-sm">{genreError}</p>}
                        </fieldset>

                        <div className="grid gap-3">
                            <Label>Cover image (optional)</Label>
                            <div className="flex flex-wrap items-center gap-4">
                                <BookCover
                                    title={form.data.title || 'Your book'}
                                    image={coverPreview}
                                    className="w-24 shrink-0 rounded-md shadow-md"
                                />
                                <div className="grid min-w-60 flex-1 gap-3">
                                    <div className="border-border bg-background/70 hover:border-primary/50 relative flex min-h-24 items-center justify-center rounded-xl border border-dashed p-5 text-center transition-colors">
                                        <Input
                                            ref={imageInput}
                                            id="cover"
                                            type="file"
                                            accept="image/*"
                                            onChange={(event) => {
                                                form.setData('image', event.target.files?.[0] ?? null);
                                                if (event.target.files?.[0]) {
                                                    form.setData('image_url', '');
                                                }
                                            }}
                                            disabled={form.processing}
                                            className="absolute inset-0 size-full cursor-pointer opacity-0"
                                        />
                                        <span className="pointer-events-none grid justify-items-center gap-1.5">
                                            <ImagePlus className="text-primary size-6" aria-hidden="true" />
                                            <span className="text-sm font-medium">{form.data.image?.name ?? 'Choose a new cover image'}</span>
                                            <span className="text-muted-foreground text-xs">Leave empty to keep current cover (max 5 MB)</span>
                                        </span>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="cover_url">Or paste an image URL</Label>
                                        <Input
                                            id="cover_url"
                                            type="url"
                                            value={form.data.image_url}
                                            onChange={(event) => {
                                                form.setData('image_url', event.target.value);
                                                if (event.target.value) {
                                                    form.setData('image', null);
                                                    if (imageInput.current) {
                                                        imageInput.current.value = '';
                                                    }
                                                }
                                            }}
                                            placeholder="https://example.com/book-cover.jpg"
                                            disabled={form.processing}
                                        />
                                    </div>
                                </div>
                            </div>
                            {form.errors.image && <p className="text-destructive text-sm">{form.errors.image}</p>}
                            {form.errors.image_url && <p className="text-destructive text-sm">{form.errors.image_url}</p>}
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="content">Manuscript content</Label>
                            <Textarea
                                id="content"
                                rows={18}
                                maxLength={10000000}
                                value={form.data.content}
                                onChange={(event) => form.setData('content', event.target.value)}
                                required
                                disabled={form.processing}
                                className="min-h-96 resize-y font-serif leading-7"
                            />
                            {form.errors.content && <p className="text-destructive text-sm">{form.errors.content}</p>}
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <Button type="submit" disabled={form.processing}>
                                <Save aria-hidden="true" />
                                {form.processing ? 'Saving...' : 'Save changes'}
                            </Button>
                            <Button variant="outline" asChild>
                                <Link href={route('my-books.index')}>Cancel</Link>
                            </Button>
                        </div>
                    </form>
                </section>
            </main>
        </AppLayout>
    );
}

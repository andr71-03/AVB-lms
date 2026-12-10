import BookCover from '@/components/book-cover';
import SearchableSelect from '@/components/searchable-select';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';

type Props = {
    book?: {
        id: number;
        author_id: number | null;
        author_name: string | null;
        publisher_id: number | null;
        title: string;
        slug: string;
        isbn: string | null;
        description: string | null;
        content: string;
        image: string | null;
    };
    authors: { id: number; name: string }[];
    publishers: { id: number; publisher_name: string }[];
    genres: { id: number; genre_name: string }[];
    selectedGenreIds?: number[];
};

function editableSlug(value: string | undefined) {
    if (!value) return '';

    try {
        return new URL(value).pathname.split('/').filter(Boolean).at(-1) ?? '';
    } catch {
        return value;
    }
}

export default function BookForm({ book, authors, publishers, genres, selectedGenreIds = [] }: Props) {
    const form = useForm({
        author_id: book?.author_id ? String(book.author_id) : '',
        author_name: book?.author_name ?? '',
        publisher_id: book?.publisher_id ? String(book.publisher_id) : '',
        title: book?.title ?? '',
        slug: editableSlug(book?.slug),
        isbn: book?.isbn ?? '',
        description: book?.description ?? '',
        content: book?.content ?? '',
        image: null as File | null,
        image_url: '',
        genres: selectedGenreIds,
    });
    const genreError = Object.entries(form.errors).find(([key]) => key.startsWith('genres'))?.[1];
    const imageInput = useRef<HTMLInputElement>(null);
    const [coverPreview, setCoverPreview] = useState(book?.image ?? null);

    useEffect(() => {
        if (form.data.image) {
            const previewUrl = URL.createObjectURL(form.data.image);
            setCoverPreview(previewUrl);

            return () => URL.revokeObjectURL(previewUrl);
        }

        setCoverPreview(form.data.image_url || book?.image || null);
    }, [book?.image, form.data.image, form.data.image_url]);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (book) {
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post(route('books.update', book.id));
            return;
        }

        form.post(route('books.store'));
    }

    return (
        <form onSubmit={submit} className="max-w-2xl space-y-5">
            <div className="grid gap-2">
                <Label htmlFor="title">Title</Label>
                <Input
                    id="title"
                    value={form.data.title}
                    onChange={(event) => form.setData('title', event.target.value)}
                    required
                    disabled={form.processing}
                />
                {form.errors.title && <p className="text-destructive text-sm">{form.errors.title}</p>}
            </div>
            <div className="grid gap-2">
                <Label htmlFor="author_id">Author</Label>
                <SearchableSelect
                    id="author_id"
                    value={form.data.author_id}
                    onValueChange={(value) => form.setData('author_id', value)}
                    options={authors.map((author) => ({ id: author.id, label: author.name }))}
                    placeholder="Select an author"
                    disabled={form.processing}
                ></SearchableSelect>
                {form.errors.author_id && <p className="text-destructive text-sm">{form.errors.author_id}</p>}
            </div>
            <div className="grid gap-2">
                <Label htmlFor="author_name">Author name (optional)</Label>
                <Input
                    id="author_name"
                    value={form.data.author_name}
                    onChange={(event) => form.setData('author_name', event.target.value)}
                    disabled={form.processing}
                />
                {form.errors.author_name && <p className="text-destructive text-sm">{form.errors.author_name}</p>}
            </div>
            <div className="grid gap-2">
                <Label htmlFor="publisher_id">Publisher</Label>
                <SearchableSelect
                    id="publisher_id"
                    value={form.data.publisher_id}
                    onValueChange={(value) => form.setData('publisher_id', value)}
                    options={publishers.map((publisher) => ({ id: publisher.id, label: publisher.publisher_name }))}
                    placeholder="Select a publisher"
                    disabled={form.processing}
                ></SearchableSelect>
                {form.errors.publisher_id && <p className="text-destructive text-sm">{form.errors.publisher_id}</p>}
            </div>
            <div className="grid gap-2">
                <Label htmlFor="slug">Slug</Label>
                <Input
                    id="slug"
                    value={form.data.slug}
                    onChange={(event) => form.setData('slug', event.target.value)}
                    required
                    disabled={form.processing}
                />
                {form.errors.slug && <p className="text-destructive text-sm">{form.errors.slug}</p>}
            </div>
            <div className="grid gap-2">
                <Label htmlFor="isbn">ISBN</Label>
                <Input id="isbn" value={form.data.isbn} onChange={(event) => form.setData('isbn', event.target.value)} disabled={form.processing} />
                {form.errors.isbn && <p className="text-destructive text-sm">{form.errors.isbn}</p>}
            </div>
            <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <textarea
                    id="description"
                    rows={4}
                    value={form.data.description}
                    onChange={(event) => form.setData('description', event.target.value)}
                    disabled={form.processing}
                    className="border-input bg-background rounded-md border px-3 py-2 text-sm"
                />
                {form.errors.description && <p className="text-destructive text-sm">{form.errors.description}</p>}
            </div>
            <div className="grid gap-2">
                <Label htmlFor="content">Book content</Label>
                <p className="text-muted-foreground text-sm">Enter the text readers will see when they select Read.</p>
                <textarea
                    id="content"
                    rows={16}
                    value={form.data.content}
                    onChange={(event) => form.setData('content', event.target.value)}
                    required
                    disabled={form.processing}
                    className="border-input bg-background rounded-md border px-3 py-2 text-sm"
                />
                {form.errors.content && <p className="text-destructive text-sm">{form.errors.content}</p>}
            </div>
            <fieldset className="grid gap-3">
                <legend className="text-sm leading-none font-medium">Genres</legend>
                <p className="text-muted-foreground text-sm">Choose any number of genres for this book.</p>
                {genres.length > 0 ? (
                    <div className="grid gap-2 sm:grid-cols-2">
                        {genres.map((genre) => (
                            <label key={genre.id} htmlFor={`genre-${genre.id}`} className="flex items-center gap-2 text-sm">
                                <Checkbox
                                    id={`genre-${genre.id}`}
                                    checked={form.data.genres.includes(genre.id)}
                                    onCheckedChange={(checked) =>
                                        form.setData(
                                            'genres',
                                            checked === true ? [...form.data.genres, genre.id] : form.data.genres.filter((id) => id !== genre.id),
                                        )
                                    }
                                    disabled={form.processing}
                                />
                                {genre.genre_name}
                            </label>
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground text-sm">No genres available. Add genres first to assign them to this book.</p>
                )}
                {genreError && <p className="text-destructive text-sm">{genreError}</p>}
            </fieldset>
            <div className="grid gap-3">
                <Label>Cover image (optional)</Label>
                <div className="flex flex-wrap items-center gap-4">
                    <BookCover title={form.data.title || 'Your book'} image={coverPreview} className="w-24 shrink-0 rounded-md shadow-md" />
                    <div className="grid min-w-60 flex-1 gap-3">
                        <div className="grid gap-2">
                            <Label htmlFor="image">Upload an image (max 2 MB)</Label>
                            <Input
                                ref={imageInput}
                                id="image"
                                type="file"
                                accept="image/*"
                                onChange={(event) => {
                                    form.setData('image', event.target.files?.[0] ?? null);
                                    if (event.target.files?.[0]) {
                                        form.setData('image_url', '');
                                    }
                                }}
                                disabled={form.processing}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="image_url">Or use an image URL</Label>
                            <Input
                                id="image_url"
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
            <div className="flex justify-end gap-2">
                <Button type="submit" disabled={form.processing}>
                    {form.processing ? 'Saving...' : book ? 'Update Book' : 'Create Book'}
                </Button>
                <Button variant="outline" asChild>
                    <Link href={route('books.index')}>Cancel</Link>
                </Button>
            </div>
        </form>
    );
}

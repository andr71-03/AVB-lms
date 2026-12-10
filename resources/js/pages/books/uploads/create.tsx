import BookCover from '@/components/book-cover';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, BookOpen, FileText, ImagePlus, Sparkles, Upload } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';

type Props = {
    genres: { id: number; genre_name: string }[];
};

export default function CreateBookUpload({ genres }: Props) {
    const form = useForm({
        title: '',
        description: '',
        publisher_name: '',
        genres: [] as number[],
        genres_present: true,
        content_type: 'pdf' as 'pdf' | 'text',
        pdf: null as File | null,
        content: '',
        image: null as File | null,
        image_url: '',
    });
    const genreError = Object.entries(form.errors).find(([key]) => key.startsWith('genres'))?.[1];
    const [coverPreview, setCoverPreview] = useState<string | null>(null);
    const imageInput = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (form.data.image) {
            const previewUrl = URL.createObjectURL(form.data.image);
            setCoverPreview(previewUrl);

            return () => URL.revokeObjectURL(previewUrl);
        }

        setCoverPreview(form.data.image_url || null);
    }, [form.data.image, form.data.image_url]);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post(route('my-books.store'), { forceFormData: true });
    }

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'My uploads', href: route('my-books.index') },
                { title: 'Upload a book', href: route('my-books.create') },
            ]}
        >
            <Head title="Upload a book" />
            <main className="mx-auto w-full max-w-4xl space-y-6 p-4 md:p-6">
                <Button variant="outline" asChild>
                    <Link href={route('my-books.index')}>
                        <ArrowLeft aria-hidden="true" />
                        My uploads
                    </Link>
                </Button>

                <section className="border-border from-card via-card to-primary/10 overflow-hidden rounded-2xl border bg-gradient-to-br shadow-sm">
                    <header className="border-border from-primary/10 flex items-center gap-4 border-b bg-gradient-to-r via-transparent to-transparent p-6 sm:p-8">
                        <div className="bg-primary text-primary-foreground flex size-12 shrink-0 items-center justify-center rounded-xl shadow-sm">
                            <BookOpen className="size-6" aria-hidden="true" />
                        </div>
                        <div>
                            <p className="text-primary flex items-center gap-1.5 text-xs font-semibold tracking-[0.16em] uppercase">
                                <Sparkles className="size-3.5" aria-hidden="true" />
                                Share your story
                            </p>
                            <h1 className="mt-1 text-2xl font-semibold tracking-tight">Upload your book</h1>
                        </div>
                    </header>

                    <form onSubmit={submit} className="grid gap-6 p-6 sm:p-8">
                        <p className="text-muted-foreground -mt-2 text-sm leading-6">
                            Add a text-based PDF or paste your manuscript as plain text. Your account name will appear as the author, and your book
                            will be published immediately.
                        </p>

                        <fieldset className="grid gap-2">
                            <legend className="text-sm leading-none font-medium">How would you like to add the manuscript?</legend>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <Button
                                    type="button"
                                    variant={form.data.content_type === 'pdf' ? 'default' : 'outline'}
                                    aria-pressed={form.data.content_type === 'pdf'}
                                    className="h-auto justify-start gap-3 px-4 py-3 text-left"
                                    onClick={() => {
                                        form.setData('content_type', 'pdf');
                                        form.clearErrors('content', 'pdf');
                                    }}
                                >
                                    <FileText className="size-5 shrink-0" aria-hidden="true" />
                                    <span className="grid gap-0.5">
                                        <span>Upload a PDF</span>
                                        <span className="text-xs font-normal opacity-75">Best for finished manuscripts</span>
                                    </span>
                                </Button>
                                <Button
                                    type="button"
                                    variant={form.data.content_type === 'text' ? 'default' : 'outline'}
                                    aria-pressed={form.data.content_type === 'text'}
                                    className="h-auto justify-start gap-3 px-4 py-3 text-left"
                                    onClick={() => {
                                        form.setData('content_type', 'text');
                                        form.setData('pdf', null);
                                        form.clearErrors('content', 'pdf');
                                    }}
                                >
                                    <BookOpen className="size-5 shrink-0" aria-hidden="true" />
                                    <span className="grid gap-0.5">
                                        <span>Paste plain text</span>
                                        <span className="text-xs font-normal opacity-75">Add your manuscript directly</span>
                                    </span>
                                </Button>
                            </div>
                        </fieldset>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div className="grid content-start gap-2">
                                <Label htmlFor="title">Book title</Label>
                                <Input
                                    id="title"
                                    value={form.data.title}
                                    onChange={(event) => form.setData('title', event.target.value)}
                                    required
                                    maxLength={255}
                                    disabled={form.processing}
                                    placeholder="Give your book a title"
                                />
                                {form.errors.title && <p className="text-destructive text-sm">{form.errors.title}</p>}
                            </div>
                            <div className="grid content-start gap-2">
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
                            <div className="grid content-start gap-2">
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
                                <p className="text-muted-foreground text-xs">This appears on the book details page, separate from the manuscript.</p>
                                {form.errors.description && <p className="text-destructive text-sm">{form.errors.description}</p>}
                            </div>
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
                                            <span className="text-sm font-medium">{form.data.image?.name ?? 'Choose a cover image'}</span>
                                            <span className="text-muted-foreground text-xs">Upload an image up to 5 MB</span>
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

                        {form.data.content_type === 'pdf' ? (
                            <div className="grid gap-2">
                                <Label htmlFor="pdf">PDF file</Label>
                                <Input
                                    id="pdf"
                                    type="file"
                                    accept="application/pdf,.pdf"
                                    onChange={(event) => form.setData('pdf', event.target.files?.[0] ?? null)}
                                    required
                                    disabled={form.processing}
                                    className="file:bg-primary file:text-primary-foreground cursor-pointer file:mr-3 file:rounded-md file:border-0 file:px-3 file:py-1.5"
                                />
                                {form.data.pdf && <p className="text-foreground text-sm font-medium">{form.data.pdf.name}</p>}
                                <p className="text-muted-foreground text-xs">
                                    Text-based PDFs up to 10 MB are supported. Scanned PDFs without selectable text cannot be imported.
                                </p>
                                {form.errors.pdf && <p className="text-destructive text-sm">{form.errors.pdf}</p>}
                            </div>
                        ) : (
                            <div className="grid gap-2">
                                <Label htmlFor="content">Book content</Label>
                                <Textarea
                                    id="content"
                                    rows={14}
                                    maxLength={100000}
                                    value={form.data.content}
                                    onChange={(event) => form.setData('content', event.target.value)}
                                    placeholder={'Begin your story here...\n\nStart a new paragraph with a blank line.'}
                                    required
                                    disabled={form.processing}
                                    className="min-h-72 resize-y rounded-md px-3 py-3 text-sm leading-7"
                                />
                                <p className="text-muted-foreground text-xs">
                                    Separate paragraphs with a blank line. Line-wrapped text is joined into readable paragraphs in the paginated
                                    reader.
                                </p>
                                {form.errors.content && <p className="text-destructive text-sm">{form.errors.content}</p>}
                            </div>
                        )}

                        <Button type="submit" size="lg" className="justify-self-start shadow-sm" disabled={form.processing}>
                            <Upload aria-hidden="true" />
                            {form.processing ? 'Publishing...' : 'Publish book'}
                        </Button>
                    </form>
                </section>
            </main>
        </AppLayout>
    );
}

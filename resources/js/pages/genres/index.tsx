import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { BookOpen, Pencil, Plus, Search, Tags, Trash2 } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';

type Book = {
    id: number;
    title: string;
};

type Genre = {
    id: number;
    genre_name: string;
    books: Book[];
};

type Props = {
    genres: Genre[];
    allBooks: Book[];
    filters: { search: string };
};

export default function Index({ genres, allBooks, filters }: Props) {
    const [search, setSearch] = useState(filters.search);
    const [bookSearch, setBookSearch] = useState('');
    const [editingGenre, setEditingGenre] = useState<Genre | null>(null);
    const [selectedBookIds, setSelectedBookIds] = useState<number[]>([]);

    const filteredBooks = useMemo(() => {
        const normalizedSearch = bookSearch.trim().toLocaleLowerCase();
        return allBooks.filter((book) => book.title.toLocaleLowerCase().includes(normalizedSearch));
    }, [allBooks, bookSearch]);

    function searchHandler(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        router.get(route('genres.index'), { search }, { preserveState: true, replace: true });
    }

    function openBookManager(genre: Genre) {
        setEditingGenre(genre);
        setSelectedBookIds(genre.books.map((book) => book.id));
        setBookSearch('');
    }

    function toggleBook(bookId: number, checked: boolean | 'indeterminate') {
        setSelectedBookIds((ids) => (checked === true ? [...ids, bookId] : ids.filter((id) => id !== bookId)));
    }

    function saveBooks() {
        if (!editingGenre) return;

        router.put(route('genres.books.update', editingGenre.id), { book_ids: selectedBookIds }, { onSuccess: () => setEditingGenre(null) });
    }

    function deleteGenre(genre: Genre) {
        if (window.confirm(`Delete "${genre.genre_name}"?`)) {
            router.delete(route('genres.destroy', genre.id));
        }
    }

    return (
        <AppLayout>
            <Head title="Genres" />
            <main className="mx-auto flex w-full max-w-7xl flex-col gap-5 p-4 md:p-6">
                <header className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Organize your collection</p>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight">Genres</h1>
                        <p className="text-muted-foreground mt-1 text-sm">Create genres and manage which books belong to each one.</p>
                    </div>
                    <Button asChild>
                        <Link href={route('genres.create')}>
                            <Plus aria-hidden="true" />
                            Add genre
                        </Link>
                    </Button>
                </header>

                <form onSubmit={searchHandler} className="flex w-full gap-2" role="search">
                    <label className="sr-only" htmlFor="genre-search">
                        Search genres or books
                    </label>
                    <Input
                        id="genre-search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search genres or books..."
                        className="min-w-0 flex-1"
                    />
                    <Button type="submit">
                        <Search aria-hidden="true" />
                        Search
                    </Button>
                    {filters.search && (
                        <Button variant="outline" asChild>
                            <Link href={route('genres.index')}>Clear</Link>
                        </Button>
                    )}
                </form>

                {genres.length > 0 ? (
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {genres.map((genre) => (
                            <article key={genre.id} className="border-border bg-card flex min-w-0 flex-col rounded-2xl border p-4 shadow-sm">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                                            <Tags className="size-5" aria-hidden="true" />
                                        </span>
                                        <div className="min-w-0">
                                            <h2 className="truncate font-semibold">{genre.genre_name}</h2>
                                            <p className="text-muted-foreground text-xs">
                                                {genre.books.length} {genre.books.length === 1 ? 'book' : 'books'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex shrink-0 gap-1">
                                        <Button variant="ghost" size="icon-sm" asChild aria-label={`Edit ${genre.genre_name}`}>
                                            <Link href={route('genres.edit', genre.id)}>
                                                <Pencil aria-hidden="true" />
                                            </Link>
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon-sm"
                                            onClick={() => deleteGenre(genre)}
                                            aria-label={`Delete ${genre.genre_name}`}
                                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                        >
                                            <Trash2 aria-hidden="true" />
                                        </Button>
                                    </div>
                                </div>

                                <div className="mt-4 min-h-12 flex-1">
                                    {genre.books.length ? (
                                        <div className="flex flex-wrap gap-1.5">
                                            {genre.books.slice(0, 4).map((book) => (
                                                <span
                                                    key={book.id}
                                                    className="bg-muted text-muted-foreground max-w-full truncate rounded-full px-2.5 py-1 text-xs"
                                                >
                                                    {book.title}
                                                </span>
                                            ))}
                                            {genre.books.length > 4 && (
                                                <span className="text-muted-foreground rounded-full px-2 py-1 text-xs">
                                                    +{genre.books.length - 4} more
                                                </span>
                                            )}
                                        </div>
                                    ) : (
                                        <p className="text-muted-foreground text-sm">No books assigned yet.</p>
                                    )}
                                </div>

                                <Button variant="outline" className="mt-3 w-full" onClick={() => openBookManager(genre)}>
                                    <BookOpen aria-hidden="true" />
                                    Manage books
                                </Button>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="border-border bg-card rounded-2xl border border-dashed p-8 text-center">
                        <Tags className="text-muted-foreground mx-auto size-8" aria-hidden="true" />
                        <p className="mt-3 font-medium">No genres found</p>
                        <p className="text-muted-foreground mt-1 text-sm">Add a genre to start organizing books.</p>
                    </div>
                )}
            </main>

            <Dialog open={editingGenre !== null} onOpenChange={(open) => !open && setEditingGenre(null)}>
                <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
                    <DialogTitle>Manage books in {editingGenre?.genre_name}</DialogTitle>
                    <DialogDescription>Select the books that should use this genre.</DialogDescription>
                    <label className="sr-only" htmlFor="genre-book-search">
                        Filter books
                    </label>
                    <Input
                        id="genre-book-search"
                        value={bookSearch}
                        onChange={(event) => setBookSearch(event.target.value)}
                        placeholder="Filter books..."
                    />
                    <div className="max-h-72 overflow-y-auto rounded-lg border p-2">
                        {filteredBooks.length ? (
                            <ul className="space-y-1">
                                {filteredBooks.map((book) => (
                                    <li key={book.id}>
                                        <label className="hover:bg-muted flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm">
                                            <Checkbox
                                                checked={selectedBookIds.includes(book.id)}
                                                onCheckedChange={(checked) => toggleBook(book.id, checked)}
                                                aria-label={`Assign ${book.title} to ${editingGenre?.genre_name}`}
                                            />
                                            <span className="min-w-0 truncate">{book.title}</span>
                                        </label>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-muted-foreground px-3 py-6 text-center text-sm">No books match that search.</p>
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditingGenre(null)}>
                            Cancel
                        </Button>
                        <Button onClick={saveBooks}>Save assignments</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}

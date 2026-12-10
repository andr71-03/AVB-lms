import BookCover from '@/components/book-cover';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react';

type SearchResult = {
    type: string;
    title: string;
    details: string | null;
    href: string | null;
};

type BrowseBook = {
    id: number;
    title: string;
    author: string | null;
    publisher: string | null;
    genres: string[];
    isbn: string | null;
    description: string | null;
    image: string | null;
    href: string | null;
};

type Genre = {
    id: number;
    genre_name: string;
};

type Suggestion = {
    type: string;
    title: string;
    details: string | null;
    href: string;
};

type Props = {
    query: string;
    results: SearchResult[];
    isAdmin: boolean;
    genres: Genre[];
    selectedGenre: number | null;
    browseBooks: BrowseBook[];
};

export default function SearchIndex({ query, results, isAdmin, genres, selectedGenre, browseBooks }: Props) {
    const breadcrumbs = [{ title: 'Search', href: route('search.index') }];
    const genreHref = (genre?: number) => route('search.index', { ...(genre ? { genre } : {}), ...(query ? { q: query } : {}) });
    const [searchText, setSearchText] = useState(query);
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
    const [suggestionError, setSuggestionError] = useState('');
    const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [activeSuggestion, setActiveSuggestion] = useState(-1);
    const canPredict = searchText.trim().length >= 2;
    const showSuggestions = isSearchFocused && canPredict;

    useEffect(() => {
        setSearchText(query);
    }, [query]);

    useEffect(() => {
        const searchQuery = searchText.trim();
        const controller = new AbortController();

        setActiveSuggestion(-1);

        if (searchQuery.length < 2) {
            setSuggestions([]);
            setSuggestionError('');
            setIsLoadingSuggestions(false);

            return () => controller.abort();
        }

        const timeout = window.setTimeout(async () => {
            setIsLoadingSuggestions(true);
            setSuggestionError('');

            try {
                const response = await fetch(route('search.suggestions', { q: searchQuery }), {
                    headers: { Accept: 'application/json' },
                    signal: controller.signal,
                });

                if (!response.ok) {
                    throw new Error('Suggestions could not be loaded.');
                }

                const payload: unknown = await response.json();

                if (
                    typeof payload !== 'object' ||
                    payload === null ||
                    !('suggestions' in payload) ||
                    !Array.isArray(payload.suggestions) ||
                    !payload.suggestions.every(isSuggestion)
                ) {
                    throw new Error('The search suggestions response was invalid.');
                }

                setSuggestions(payload.suggestions);
            } catch (error) {
                if (error instanceof DOMException && error.name === 'AbortError') {
                    return;
                }

                setSuggestions([]);
                setSuggestionError(error instanceof Error ? error.message : 'Suggestions could not be loaded.');
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoadingSuggestions(false);
                }
            }
        }, 250);

        return () => {
            window.clearTimeout(timeout);
            controller.abort();
        };
    }, [searchText]);

    function searchFor(queryToSearch = searchText.trim()) {
        if (!queryToSearch) return;

        setIsSearchFocused(false);
        router.get(route('search.index'), { q: queryToSearch }, { preserveState: true, replace: true });
    }

    function submitSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        searchFor();
    }

    function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        const optionCount = suggestions.length + 1;

        if (event.key === 'ArrowDown' && showSuggestions) {
            event.preventDefault();
            setActiveSuggestion((active) => Math.min(active + 1, optionCount - 1));
        } else if (event.key === 'ArrowUp' && showSuggestions) {
            event.preventDefault();
            setActiveSuggestion((active) => Math.max(active - 1, -1));
        } else if (event.key === 'Escape') {
            setIsSearchFocused(false);
            setActiveSuggestion(-1);
        } else if (event.key === 'Enter' && showSuggestions && activeSuggestion >= 0) {
            event.preventDefault();

            if (activeSuggestion === 0) {
                searchFor();
            } else {
                router.visit(suggestions[activeSuggestion - 1].href);
            }

            setIsSearchFocused(false);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={query ? `Search: ${query}` : 'Search'} />
            <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 md:p-6">
                <header className="space-y-2">
                    <p className="text-primary text-sm font-semibold tracking-wide uppercase">AVB Library</p>
                    <h1 className="text-3xl font-semibold tracking-tight">Search the library</h1>
                    <p className="text-muted-foreground">
                        {isAdmin
                            ? 'Search library records. Choose a result to manage it in its existing admin page.'
                            : 'Find books by title, author, publisher, genre, ISBN, or description.'}
                    </p>
                </header>

                <form onSubmit={submitSearch} className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative min-w-0 flex-1">
                        <label className="sr-only" htmlFor="library-search">
                            Search keywords
                        </label>
                        <Input
                            id="library-search"
                            type="search"
                            value={searchText}
                            onChange={(event) => setSearchText(event.target.value)}
                            onFocus={() => setIsSearchFocused(true)}
                            onBlur={() => setIsSearchFocused(false)}
                            onKeyDown={handleSearchKeyDown}
                            role="combobox"
                            aria-autocomplete="list"
                            aria-expanded={showSuggestions}
                            aria-controls="library-search-suggestions"
                            aria-activedescendant={activeSuggestion >= 0 ? `search-option-${activeSuggestion}` : undefined}
                            maxLength={120}
                            placeholder="Try a title, author, genre, or keyword"
                            className="h-12 rounded-lg px-4 text-base"
                        />
                        {showSuggestions && (
                            <div
                                id="library-search-suggestions"
                                role="listbox"
                                aria-label="Search predictions"
                                className="border-border bg-popover text-popover-foreground absolute top-full z-30 mt-2 max-h-96 w-full overflow-y-auto rounded-xl border p-1.5 shadow-xl"
                            >
                                <button
                                    id="search-option-0"
                                    type="button"
                                    role="option"
                                    aria-selected={activeSuggestion === 0}
                                    onMouseDown={(event) => event.preventDefault()}
                                    onClick={() => searchFor()}
                                    className={`hover:bg-accent flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition ${
                                        activeSuggestion === 0 ? 'bg-accent' : ''
                                    }`}
                                >
                                    <Search className="text-muted-foreground mt-0.5 size-4 shrink-0" aria-hidden="true" />
                                    <span className="min-w-0">
                                        <span className="block text-sm font-medium">
                                            Search for <span className="text-primary">“{searchText.trim()}”</span>
                                        </span>
                                        <span className="text-muted-foreground mt-0.5 block text-xs">Show all matching records</span>
                                    </span>
                                </button>

                                {isLoadingSuggestions && <p className="text-muted-foreground px-3 py-2 text-sm">Finding matches…</p>}
                                {suggestionError && (
                                    <p role="alert" className="text-destructive px-3 py-2 text-sm">
                                        {suggestionError}
                                    </p>
                                )}
                                {!isLoadingSuggestions && !suggestionError && suggestions.length === 0 && (
                                    <p className="text-muted-foreground px-3 py-2 text-sm">
                                        {isAdmin
                                            ? 'No quick matches yet. Search for the full keyword.'
                                            : 'No matching titles yet. Search for the full keyword.'}
                                    </p>
                                )}
                                {suggestions.map((suggestion, index) => {
                                    const optionIndex = index + 1;

                                    return (
                                        <button
                                            id={`search-option-${optionIndex}`}
                                            key={`${suggestion.type}-${suggestion.title}-${index}`}
                                            type="button"
                                            role="option"
                                            aria-selected={activeSuggestion === optionIndex}
                                            onMouseDown={(event) => event.preventDefault()}
                                            onClick={() => {
                                                setIsSearchFocused(false);
                                                router.visit(suggestion.href);
                                            }}
                                            className={`hover:bg-accent block w-full rounded-lg px-3 py-2.5 text-left transition ${
                                                activeSuggestion === optionIndex ? 'bg-accent' : ''
                                            }`}
                                        >
                                            <span className="flex items-center justify-between gap-3">
                                                <span className="truncate text-sm font-medium">{suggestion.title}</span>
                                                <span className="bg-primary/10 text-primary shrink-0 rounded-full px-2 py-0.5 text-[0.65rem] font-semibold">
                                                    {suggestion.type}
                                                </span>
                                            </span>
                                            {suggestion.details && (
                                                <span className="text-muted-foreground mt-0.5 block truncate text-xs">{suggestion.details}</span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                    <Button type="submit" className="h-12 rounded-lg px-5">
                        <Search aria-hidden="true" />
                        Search
                    </Button>
                </form>

                {query && (
                    <section aria-live="polite" className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="text-lg font-semibold">
                                Results for <span className="text-primary">“{query}”</span>
                            </h2>
                            <span className="text-muted-foreground text-sm">
                                {results.length} {results.length === 1 ? 'result' : 'results'}
                            </span>
                        </div>

                        {results.length ? (
                            <ul className="grid gap-3">
                                {results.map((result, index) => {
                                    const content = (
                                        <>
                                            <span className="bg-primary/10 text-primary inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-semibold">
                                                {result.type}
                                            </span>
                                            <h3 className="mt-2 text-lg font-semibold">{result.title}</h3>
                                            {result.details && <p className="text-muted-foreground mt-1 text-sm leading-6">{result.details}</p>}
                                            {result.href && (
                                                <span className="text-primary mt-3 inline-block text-sm font-medium">
                                                    {isAdmin ? 'Manage record →' : 'View book →'}
                                                </span>
                                            )}
                                        </>
                                    );

                                    return (
                                        <li key={`${result.type}-${result.title}-${index}`}>
                                            {result.href ? (
                                                <Link
                                                    href={result.href}
                                                    className="border-border bg-card hover:border-primary/40 hover:bg-accent/40 focus-visible:ring-ring block rounded-xl border p-4 transition focus-visible:ring-2 focus-visible:outline-none"
                                                >
                                                    {content}
                                                </Link>
                                            ) : (
                                                <article className="border-border bg-card rounded-xl border p-4">{content}</article>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        ) : (
                            <div className="border-border bg-card rounded-xl border p-6 text-center">
                                <p className="font-medium">No matching records found.</p>
                                <p className="text-muted-foreground mt-1 text-sm">Try a different title, author, or keyword.</p>
                            </div>
                        )}
                    </section>
                )}

                <section id="browse-books" className="scroll-mt-6 space-y-5" aria-labelledby="browse-books-heading">
                    <div className="space-y-1">
                        <h2 id="browse-books-heading" className="text-xl font-semibold tracking-tight">
                            {query ? 'Browse more books' : 'Browse the collection'}
                        </h2>
                        <p className="text-muted-foreground text-sm">
                            {query
                                ? 'Explore more titles by genre or clear your search to see the latest additions.'
                                : 'Explore recently added books, or narrow the collection by genre.'}
                        </p>
                    </div>

                    <nav className="flex flex-wrap gap-2" aria-label="Browse books by genre">
                        <Link
                            href={genreHref()}
                            aria-current={!selectedGenre ? 'page' : undefined}
                            className={`hover:border-primary/50 hover:bg-accent rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                                !selectedGenre ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card'
                            }`}
                        >
                            All genres
                        </Link>
                        {genres.map((genre) => (
                            <Link
                                key={genre.id}
                                href={genreHref(genre.id)}
                                aria-current={selectedGenre === genre.id ? 'page' : undefined}
                                className={`hover:border-primary/50 hover:bg-accent rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                                    selectedGenre === genre.id ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card'
                                }`}
                            >
                                {genre.genre_name}
                            </Link>
                        ))}
                    </nav>

                    {browseBooks.length ? (
                        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {browseBooks.map((book) => (
                                <li key={book.id} className="min-w-0">
                                    <article className="border-border bg-card relative flex h-full flex-col overflow-hidden rounded-xl border transition hover:-translate-y-0.5 hover:shadow-lg motion-reduce:transform-none">
                                        {book.href && (
                                            <Link
                                                href={book.href}
                                                aria-label={`${isAdmin ? 'Manage' : 'View'} ${book.title}`}
                                                className="focus-visible:outline-primary absolute inset-0 z-10 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2"
                                            />
                                        )}
                                        <BookCover title={book.title} image={book.image} className="w-full" />
                                        <div className="flex flex-1 flex-col p-4">
                                            <h3 className="text-lg leading-snug font-semibold">{book.title}</h3>
                                            <p className="text-muted-foreground mt-1 text-sm">
                                                {book.author ? `By ${book.author}` : 'Author not listed'}
                                            </p>
                                            {book.publisher && <p className="text-muted-foreground mt-1 text-xs">{book.publisher}</p>}
                                            {book.genres.length > 0 && (
                                                <div className="mt-3 flex flex-wrap gap-1.5">
                                                    {book.genres.map((genre) => (
                                                        <span
                                                            key={genre}
                                                            className="bg-secondary text-secondary-foreground rounded-full px-2 py-0.5 text-xs"
                                                        >
                                                            {genre}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                            {book.description && (
                                                <p className="text-muted-foreground mt-3 line-clamp-3 text-sm leading-6">{book.description}</p>
                                            )}
                                            {book.isbn && <p className="text-muted-foreground mt-auto pt-4 text-xs">ISBN: {book.isbn}</p>}
                                            {book.href && (
                                                <span className="text-primary mt-3 text-sm font-medium">
                                                    {isAdmin ? 'Manage book' : 'View book details'}
                                                </span>
                                            )}
                                        </div>
                                    </article>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="border-border bg-card text-muted-foreground rounded-xl border border-dashed p-8 text-center">
                            {selectedGenre ? 'No books are available in this genre yet.' : 'No books have been added to the catalog yet.'}
                        </div>
                    )}
                </section>
            </main>
        </AppLayout>
    );
}

function isSuggestion(value: unknown): value is Suggestion {
    return (
        typeof value === 'object' &&
        value !== null &&
        'type' in value &&
        typeof value.type === 'string' &&
        'title' in value &&
        typeof value.title === 'string' &&
        'details' in value &&
        (typeof value.details === 'string' || value.details === null) &&
        'href' in value &&
        typeof value.href === 'string'
    );
}

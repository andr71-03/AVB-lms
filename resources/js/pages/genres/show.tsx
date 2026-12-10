import ResourceDetailPage from '@/components/resource-detail-page';

type GenreDetails = {
    id: number;
    name: string;
    books: { id: number; title: string }[];
};

export default function GenreShow({ genre }: { genre: GenreDetails }) {
    return (
        <ResourceDetailPage
            title={genre.name}
            resourceName="Genre"
            backUrl={route('genres.index')}
            showUrl={route('genres.show', genre.id)}
            editUrl={route('genres.edit', genre.id)}
            fields={[
                {
                    label: 'Books',
                    value: `${genre.books.length} ${genre.books.length === 1 ? 'book' : 'books'}`,
                    links: genre.books.map((book) => ({
                        label: book.title,
                        href: route('catalog.books.show', book.id),
                    })),
                },
            ]}
        />
    );
}

import ResourceDetailPage from '@/components/resource-detail-page';

type PublisherDetails = {
    id: number;
    name: string;
    authors: { id: number; name: string }[];
    books: { id: number; title: string }[];
};

export default function PublisherShow({ publisher }: { publisher: PublisherDetails }) {
    return (
        <ResourceDetailPage
            title={publisher.name}
            resourceName="Publisher"
            backUrl={route('publishers.index')}
            showUrl={route('publishers.show', publisher.id)}
            editUrl={route('publishers.edit', publisher.id)}
            fields={[
                {
                    label: 'Authors',
                    value: `${publisher.authors.length} ${publisher.authors.length === 1 ? 'author' : 'authors'}`,
                    links: publisher.authors.map((author) => ({
                        label: author.name,
                        href: route('authors.show', author.id),
                    })),
                },
                {
                    label: 'Books',
                    value: `${publisher.books.length} ${publisher.books.length === 1 ? 'book' : 'books'}`,
                    links: publisher.books.map((book) => ({
                        label: book.title,
                        href: route('catalog.books.show', book.id),
                    })),
                },
            ]}
        />
    );
}

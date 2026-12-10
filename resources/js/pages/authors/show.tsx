import ResourceDetailPage from '@/components/resource-detail-page';

type AuthorDetails = {
    id: number;
    name: string;
    publisher: { id: number; name: string } | null;
    profileId: number | null;
    biography: string | null;
    books: { id: number; title: string }[];
};

export default function AuthorShow({ author }: { author: AuthorDetails }) {
    return (
        <ResourceDetailPage
            title={author.name}
            resourceName="Author"
            backUrl={route('authors.index')}
            showUrl={route('authors.show', author.id)}
            editUrl={route('authors.edit', author.id)}
            fields={[
                {
                    label: 'Publisher',
                    value: author.publisher?.name ?? null,
                    href: author.publisher ? route('publishers.show', author.publisher.id) : null,
                },
                {
                    label: 'Author profile',
                    value: author.profileId ? 'View biography' : null,
                    href: author.profileId ? route('authorprofiles.show', author.profileId) : null,
                },
                { label: 'Biography', value: author.biography },
                {
                    label: 'Books',
                    value: `${author.books.length} ${author.books.length === 1 ? 'book' : 'books'}`,
                    links: author.books.map((book) => ({
                        label: book.title,
                        href: route('catalog.books.show', book.id),
                    })),
                },
            ]}
        />
    );
}

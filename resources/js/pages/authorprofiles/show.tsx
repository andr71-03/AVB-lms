import ResourceDetailPage from '@/components/resource-detail-page';

type AuthorProfileDetails = {
    id: number;
    authorId: number | null;
    authorName: string | null;
    bio: string | null;
};

export default function AuthorProfileShow({ authorProfile }: { authorProfile: AuthorProfileDetails }) {
    return (
        <ResourceDetailPage
            title={authorProfile.authorName ? `${authorProfile.authorName}'s profile` : 'Author profile'}
            resourceName="Author profile"
            backUrl={route('authorprofiles.index')}
            showUrl={route('authorprofiles.show', authorProfile.id)}
            editUrl={route('authorprofiles.edit', authorProfile.id)}
            fields={[
                {
                    label: 'Author',
                    value: authorProfile.authorName,
                    href: authorProfile.authorId ? route('authors.show', authorProfile.authorId) : null,
                },
                { label: 'Biography', value: authorProfile.bio },
            ]}
        />
    );
}

import ResourceDetailPage from '@/components/resource-detail-page';

type ReviewDetails = {
    id: number;
    reviewer: string | null;
    stars: number;
    comment: string | null;
    reviewable: string;
    reviewableHref: string | null;
};

export default function ReviewShow({ review }: { review: ReviewDetails }) {
    return (
        <ResourceDetailPage
            title={`Review #${review.id}`}
            resourceName="Review"
            backUrl={route('reviews.index')}
            showUrl={route('reviews.show', review.id)}
            editUrl={route('reviews.edit', review.id)}
            fields={[
                { label: 'Reviewer', value: review.reviewer },
                { label: 'Rating', value: `${review.stars} / 5` },
                { label: 'Reviewed item', value: review.reviewable, href: review.reviewableHref },
                { label: 'Comment', value: review.comment },
            ]}
        />
    );
}

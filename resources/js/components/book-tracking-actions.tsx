import { Button } from '@/components/ui/button';
import { router } from '@inertiajs/react';
import { BookmarkPlus, Check, Clock3, LibraryBig } from 'lucide-react';
import { useState } from 'react';

type Props = {
    bookId: number;
    isRead: boolean;
    isSaved: boolean;
};

export default function BookTrackingActions({ bookId, isRead, isSaved }: Props) {
    const [processing, setProcessing] = useState(false);

    function toggleReadStatus() {
        setProcessing(true);
        router.patch(route('book-reading-status.update', bookId), { read: !isRead }, { preserveScroll: true, onFinish: () => setProcessing(false) });
    }

    function toggleLibraryStatus() {
        setProcessing(true);
        if (isSaved) {
            router.delete(route('library.books.destroy', bookId), {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
            });
        } else {
            router.put(route('library.books.store', bookId), {}, { preserveScroll: true, onFinish: () => setProcessing(false) });
        }
    }

    return (
        <div className="flex flex-wrap gap-2">
            <Button
                type="button"
                variant={isRead ? 'secondary' : 'outline'}
                size="sm"
                aria-pressed={isRead}
                title={isRead ? 'Click to mark as unread' : undefined}
                onClick={toggleReadStatus}
                disabled={processing}
            >
                {isRead ? <Check aria-hidden="true" /> : <Clock3 aria-hidden="true" />}
                {isRead ? 'Already Read' : 'Mark as read'}
            </Button>
            <Button
                type="button"
                variant={isSaved ? 'secondary' : 'outline'}
                size="sm"
                aria-pressed={isSaved}
                onClick={toggleLibraryStatus}
                disabled={processing}
            >
                {isSaved ? <LibraryBig aria-hidden="true" /> : <BookmarkPlus aria-hidden="true" />}
                {isSaved ? 'In My Library' : 'Add to Library'}
            </Button>
        </div>
    );
}

import { BookOpen } from 'lucide-react';
import { useState } from 'react';

type Props = {
    title: string;
    image: string | null;
    className?: string;
};

const coverStyles = [
    'from-[#251713] via-[#694433] to-[#35231c]',
    'from-[#3b241b] via-[#8a5b3e] to-[#4a3024]',
    'from-[#302018] via-[#765638] to-[#2a1b16]',
    'from-[#4a2d1f] via-[#ad794b] to-[#4b2c20]',
];

export default function BookCover({ title, image, className = '' }: Props) {
    const styleIndex = Array.from(title).reduce((total, character) => total + character.charCodeAt(0), 0) % coverStyles.length;
    const [failedImage, setFailedImage] = useState<string | null>(null);
    const imageFailed = image !== null && failedImage === image;

    return (
        <div className={`relative isolate aspect-[3/4] overflow-hidden ${className}`}>
            {image && !imageFailed ? (
                <img src={image} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" onError={() => setFailedImage(image)} />
            ) : (
                <div
                    className={`absolute inset-0 bg-gradient-to-br ${coverStyles[styleIndex]}`}
                    role="img"
                    aria-label={`Decorative cover for ${title}`}
                >
                    <div className="absolute -top-12 -right-10 size-48 rounded-full border border-white/20" />
                    <div className="absolute -right-4 -bottom-16 size-56 rounded-full border border-white/15" />
                    <div className="absolute top-1/4 -left-12 size-40 rounded-full bg-white/10 blur-2xl" />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent px-5 pt-20 pb-5 text-white">
                        <BookOpen className="mb-3 size-6 text-white/75" aria-hidden="true" />
                        <p className="line-clamp-3 font-serif text-xl leading-tight font-semibold">{title}</p>
                        <p className="mt-2 text-[10px] tracking-[0.22em] text-white/70 uppercase">AVB Library</p>
                    </div>
                </div>
            )}
        </div>
    );
}

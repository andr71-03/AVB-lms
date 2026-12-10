export interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
}
export interface Publisher {
    id: number;
    publisher_name: string;
    created_at?: string;
    updated_at?: string;
}

export interface Author {
    id: number;
    publisher_id: number;
    name: string;
    created_at?: string;
    updated_at?: string;

    publisher?: Publisher;
    profile?: AuthorProfile;
    books?: Book[];
}

export interface AuthorProfile {
    id: number;
    author_id: number;
    bio: string | null;
    created_at?: string;
    updated_at?: string;

    author?: Author;
}

export interface Book {
    id: number;
    author_id: number | null;
    author_name?: string | null;
    publisher_id: number | null;
    owner_id?: number | null;
    title: string;
    slug: string;
    isbn: string | null;
    description: string | null;
    image: string | null;
    created_at?: string;
    updated_at?: string;

    author?: Author;
    publisher?: Publisher;
    genres?: Genre[];
    reviews?: Review[];
}

export interface Genre {
    id: number;
    genre_name: string;
    created_at?: string;
    updated_at?: string;

    books?: Book[];
}

export interface Review {
    id: number;
    user_id: number;
    stars: number;
    comment: string | null;
    reviewable_id: number;
    reviewable_type: string;
    created_at?: string;
    updated_at?: string;

    user?: User;
}

export interface User {
    id: number;
    name: string;
    email: string;
    created_at?: string;
    updated_at?: string;
}


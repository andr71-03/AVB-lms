import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, BookOpen, LibraryBig } from 'lucide-react';

import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import { type SharedData } from '@/types';

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Welcome">
                <meta name="description" content="Explore and manage your library collection in one place." />
            </Head>
            <div className="bg-background text-foreground min-h-screen">
                <header className="bg-[#2a1b17] text-[#fbf6ef] shadow-lg shadow-black/10">
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4 sm:px-8">
                        <Link href={route('home')} className="flex items-center gap-3 font-semibold tracking-tight">
                            <span className="flex size-10 items-center justify-center rounded-xl bg-[#c8843f] text-[#2a1b17] shadow-md shadow-black/20">
                                <BookOpen className="size-5" aria-hidden="true" />
                            </span>
                            <span className="text-sm sm:text-base">AVB Library</span>
                        </Link>

                        <nav className="flex items-center gap-2 sm:gap-4" aria-label="Main navigation">
                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="rounded-lg bg-[#fbf6ef] px-4 py-2 text-sm font-semibold text-[#38271f] transition hover:bg-[#f3e9db] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('login')}
                                        className="rounded-lg px-2 py-2 text-sm font-medium text-[#f3e9db] transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-3"
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="rounded-lg bg-[#c8843f] px-3 py-2 text-sm font-semibold text-[#2a1b17] shadow-md shadow-black/20 transition hover:bg-[#d9a066] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-4"
                                    >
                                        Register
                                    </Link>
                                </>
                            )}
                            <AppearanceToggleDropdown />
                        </nav>
                    </div>
                </header>

                <main className="via-background dark:from-background dark:via-background relative isolate flex min-h-[calc(100vh-72px)] items-center overflow-hidden bg-gradient-to-br from-[#fbf6ef] to-[#ead9c5] px-5 py-12 sm:px-8 lg:py-20 dark:to-[#1c1210]">
                    <div className="pointer-events-none absolute -top-32 right-[-5rem] -z-10 size-96 rounded-full bg-[#d9a066]/25 blur-3xl dark:bg-[#c8843f]/10" />
                    <div className="border-border bg-card mx-auto grid w-full max-w-6xl overflow-hidden rounded-3xl border shadow-2xl shadow-slate-900/10 lg:grid-cols-[1.05fr_0.95fr]">
                        <section className="flex flex-col justify-center p-8 sm:p-12 lg:p-16">
                            <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-[#d9c2a8] bg-[#f3e9db] px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#694832] dark:border-[#6b4935] dark:bg-[#3b2620] dark:text-[#e5c6a5]">
                                <LibraryBig className="size-4" aria-hidden="true" />
                                YOUR LIBRARY, MADE SIMPLE
                            </div>
                            <h1 className="max-w-xl text-4xl leading-tight font-bold tracking-tight text-[#30251f] sm:text-5xl dark:text-white">
                                Discover more in your library.
                            </h1>
                            <p className="text-muted-foreground mt-5 max-w-lg text-base leading-7 sm:text-lg">
                                Keep books, authors, publishers, and library records organized in one welcoming place.
                            </p>

                            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                {auth.user ? (
                                    <>
                                        <Link
                                            href={route('dashboard')}
                                            className="group bg-primary text-primary-foreground shadow-primary/20 hover:bg-primary/90 focus-visible:outline-ring inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold shadow-lg transition focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:hover:-translate-y-0.5"
                                        >
                                            Open dashboard{' '}
                                            <ArrowRight
                                                className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                                                aria-hidden="true"
                                            />
                                        </Link>
                                        {auth.user.role !== 'admin' && (
                                            <Link
                                                href={route('catalog.index')}
                                                className="border-border bg-background text-foreground hover:bg-muted focus-visible:outline-ring inline-flex h-12 items-center justify-center rounded-xl border px-6 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2"
                                            >
                                                Browse books
                                            </Link>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        <Link
                                            href={route('register')}
                                            className="group bg-primary text-primary-foreground shadow-primary/20 hover:bg-primary/90 focus-visible:outline-ring inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold shadow-lg transition focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:hover:-translate-y-0.5"
                                        >
                                            Create an account{' '}
                                            <ArrowRight
                                                className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                                                aria-hidden="true"
                                            />
                                        </Link>
                                        <Link
                                            href={route('login')}
                                            className="border-border bg-background text-foreground hover:bg-muted focus-visible:outline-ring inline-flex h-12 items-center justify-center rounded-xl border px-6 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2"
                                        >
                                            Log in
                                        </Link>
                                    </>
                                )}
                            </div>
                            <p className="text-muted-foreground mt-5 text-sm">
                                {auth.user ? 'Welcome back to your library.' : 'Already have an account? '}
                                {!auth.user && (
                                    <Link href={route('login')} className="text-primary font-semibold underline-offset-4 hover:underline">
                                        Log in here
                                    </Link>
                                )}
                            </p>
                        </section>

                        <aside className="relative flex min-h-72 items-center justify-center overflow-hidden bg-gradient-to-br from-[#493127] via-[#3b2620] to-[#1c1210] p-8 text-white sm:min-h-96 lg:min-h-full">
                            <div className="absolute -top-20 -right-16 size-64 rounded-full bg-[#d9a066]/20 blur-3xl" />
                            <div className="absolute -bottom-28 -left-16 size-72 rounded-full bg-[#c8843f]/15 blur-3xl" />
                            <div className="relative w-full max-w-sm rounded-2xl border border-white/15 bg-white/10 p-6 shadow-2xl shadow-black/25 backdrop-blur-sm transition-transform duration-300 hover:shadow-black/40 motion-safe:hover:-translate-y-1 motion-reduce:transition-none sm:p-8">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold tracking-[0.18em] text-[#e8c7a2]">LIBRARY COLLECTION</span>
                                    <BookOpen className="size-5 text-[#e8c7a2]" aria-hidden="true" />
                                </div>
                                <div className="mt-8 flex h-36 items-end justify-center gap-3" aria-hidden="true">
                                    <div className="h-28 w-16 rounded-t-md border border-white/20 bg-gradient-to-b from-[#d9a066] to-[#6b4935] shadow-lg transition-transform duration-200 motion-safe:hover:-translate-y-2 motion-reduce:transition-none" />
                                    <div className="h-36 w-20 rounded-t-md border border-white/20 bg-gradient-to-b from-[#e7c7a3] to-[#8a5b3e] shadow-lg transition-transform duration-200 motion-safe:hover:-translate-y-2 motion-reduce:transition-none" />
                                    <div className="h-32 w-16 rounded-t-md border border-white/20 bg-gradient-to-b from-[#c8843f] to-[#493127] shadow-lg transition-transform duration-200 motion-safe:hover:-translate-y-2 motion-reduce:transition-none" />
                                    <div className="h-24 w-14 rounded-t-md border border-white/20 bg-gradient-to-b from-[#e3d3bd] to-[#8b7866] shadow-lg transition-transform duration-200 motion-safe:hover:-translate-y-2 motion-reduce:transition-none" />
                                </div>
                                <div className="mt-7 border-t border-white/15 pt-5">
                                    <p className="text-lg font-semibold">A good place for every story.</p>
                                    <p className="mt-1 text-sm leading-6 text-[#f3e9db]">Find, organize, and keep track of the books that matter.</p>
                                </div>
                            </div>
                        </aside>
                    </div>
                </main>

                <section aria-labelledby="library-introduction" className="bg-background px-5 py-20 sm:px-8 sm:py-24">
                    <div className="mx-auto max-w-6xl">
                        <div className="mx-auto max-w-2xl text-center">
                            <p className="text-primary text-sm font-semibold tracking-[0.16em] uppercase">A home for your collection</p>
                            <h2
                                id="library-introduction"
                                className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
                            >
                                Spend less time keeping track. More time getting lost in a good book.
                            </h2>
                            <p className="text-muted-foreground mt-5 text-base leading-7">
                                AVB Library brings books, authors, publishers, and library records into one clear workspace, so your collection is
                                easier to manage and explore.
                            </p>
                        </div>

                        <div className="mt-12 grid gap-5 md:grid-cols-3">
                            <article className="group border-border bg-card hover:border-primary/40 rounded-2xl border p-6 shadow-sm transition-all duration-200 hover:shadow-xl motion-safe:hover:-translate-y-1 motion-reduce:transition-none">
                                <span className="bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground flex size-11 items-center justify-center rounded-xl transition-colors duration-200">
                                    <BookOpen className="size-5" aria-hidden="true" />
                                </span>
                                <h3 className="mt-5 text-lg font-semibold">One organized collection</h3>
                                <p className="text-muted-foreground mt-2 text-sm leading-6">
                                    Keep your book catalogue and the details around it together in one easy-to-follow place.
                                </p>
                            </article>
                            <article className="group border-border bg-card hover:border-primary/40 rounded-2xl border p-6 shadow-sm transition-all duration-200 hover:shadow-xl motion-safe:hover:-translate-y-1 motion-reduce:transition-none">
                                <span className="bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground flex size-11 items-center justify-center rounded-xl transition-colors duration-200">
                                    <LibraryBig className="size-5" aria-hidden="true" />
                                </span>
                                <h3 className="mt-5 text-lg font-semibold">People and publications, connected</h3>
                                <p className="text-muted-foreground mt-2 text-sm leading-6">
                                    Bring authors, publishers, and the books they belong to into clearer view.
                                </p>
                            </article>
                            <article className="group border-border bg-card hover:border-primary/40 rounded-2xl border p-6 shadow-sm transition-all duration-200 hover:shadow-xl motion-safe:hover:-translate-y-1 motion-reduce:transition-none">
                                <span className="bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground flex size-11 items-center justify-center rounded-xl transition-colors duration-200">
                                    <ArrowRight className="size-5" aria-hidden="true" />
                                </span>
                                <h3 className="mt-5 text-lg font-semibold">A smoother way to manage</h3>
                                <p className="text-muted-foreground mt-2 text-sm leading-6">
                                    Spend less time tracking down information and more time caring for your library.
                                </p>
                            </article>
                        </div>
                    </div>
                </section>

                <section aria-labelledby="library-workflow" className="bg-[#2a1b17] px-5 py-20 text-white sm:px-8 sm:py-24">
                    <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_0.85fr] lg:items-center">
                        <div>
                            <p className="text-sm font-semibold tracking-[0.16em] text-[#ddb58e] uppercase">Made for the life of a library</p>
                            <h2 id="library-workflow" className="mt-4 max-w-xl text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
                                Make room for what comes next.
                            </h2>
                            <p className="mt-5 max-w-xl text-base leading-7 text-[#f3e9db]">
                                Whether you’re starting a collection or looking after a well-loved catalogue, AVB Library makes the important details
                                easier to keep in view—so your attention can return to the stories behind them.
                            </p>
                            <blockquote className="mt-8 border-l-2 border-[#c8843f] pl-5 text-lg leading-7 text-[#e8c7a2]">
                                A well-kept library is a map of all the places curiosity can take you.
                            </blockquote>
                            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                                <Link
                                    href={auth.user ? route('dashboard') : route('register')}
                                    className="group bg-primary text-primary-foreground shadow-primary/20 hover:bg-primary/90 focus-visible:outline-ring inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold shadow-lg transition hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:hover:-translate-y-0.5"
                                >
                                    {auth.user ? 'Open your dashboard' : 'Start your library'}
                                    <ArrowRight
                                        className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                                        aria-hidden="true"
                                    />
                                </Link>
                                {!auth.user && (
                                    <Link
                                        href={route('login')}
                                        className="inline-flex h-11 items-center justify-center rounded-xl border border-white/25 px-5 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                                    >
                                        Log in
                                    </Link>
                                )}
                            </div>
                        </div>

                        <div className="rounded-2xl border border-white/15 bg-white/5 p-6 sm:p-8">
                            <h3 className="text-lg font-semibold">A clear path from shelf to catalogue</h3>
                            <ol className="mt-6 space-y-5">
                                <li className="group -m-3 flex gap-4 rounded-xl p-3 transition-colors duration-200 hover:bg-white/10">
                                    <span className="text-sm font-semibold text-[#ddb58e] transition-colors group-hover:text-white">01</span>
                                    <div>
                                        <p className="font-medium">Gather the essentials</p>
                                        <p className="mt-1 text-sm leading-6 text-slate-300">
                                            Add books and the details that make each one easy to recognize.
                                        </p>
                                    </div>
                                </li>
                                <li className="group -m-3 flex gap-4 rounded-xl p-3 transition-colors duration-200 hover:bg-white/10">
                                    <span className="text-sm font-semibold text-[#ddb58e] transition-colors group-hover:text-white">02</span>
                                    <div>
                                        <p className="font-medium">Connect the collection</p>
                                        <p className="mt-1 text-sm leading-6 text-slate-300">
                                            Keep authors, genres, and publishers close to the books they describe.
                                        </p>
                                    </div>
                                </li>
                                <li className="group -m-3 flex gap-4 rounded-xl p-3 transition-colors duration-200 hover:bg-white/10">
                                    <span className="text-sm font-semibold text-[#ddb58e] transition-colors group-hover:text-white">03</span>
                                    <div>
                                        <p className="font-medium">Keep it growing</p>
                                        <p className="mt-1 text-sm leading-6 text-slate-300">
                                            Return to one workspace to manage and care for your library over time.
                                        </p>
                                    </div>
                                </li>
                            </ol>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}

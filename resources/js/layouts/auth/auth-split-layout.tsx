import AppLogoIcon from '@/components/app-logo-icon';
import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';

interface AuthLayoutProps {
    children: React.ReactNode;
    title?: string;
    description?: string;
}

export default function AuthSplitLayout({ children, title, description }: AuthLayoutProps) {
    const { quote } = usePage<SharedData>().props;

    return (
        <div className="auth-shell group relative min-h-dvh overflow-hidden">
            <div className="absolute top-4 right-4 z-30">
                <AppearanceToggleDropdown />
            </div>

            <div className="relative mx-auto flex min-h-dvh max-w-7xl items-center justify-center px-4 py-6 sm:px-6 lg:px-8">
                <div className="grid w-full max-w-6xl overflow-hidden rounded-[28px] border border-white/10 bg-black/10 shadow-[0_30px_80px_rgba(0,0,0,0.35)] backdrop-blur-sm lg:grid-cols-[1.12fr_0.88fr]">
                    <div className="relative hidden min-h-[620px] overflow-hidden bg-slate-800 p-10 text-white lg:flex">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.26),transparent_25%),radial-gradient(circle_at_bottom_right,_rgba(96,165,250,0.18),transparent_32%),linear-gradient(140deg,#0f172a_0%,#1e293b_48%,#111827_100%)]" />
                        <div className="absolute inset-0 [background-image:linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] [background-size:44px_44px] opacity-35" />

                        <div className="relative z-10 flex h-full w-full flex-col">
                            <Link href={route('home')} className="flex items-center text-lg font-medium tracking-[0.02em] text-stone-100">
                                <AppLogoIcon className="mr-3 size-9 rounded-md border border-white/15 bg-white/5 p-1.5" />
                                AVB Library
                            </Link>

                            <div className="mt-16 max-w-md space-y-5">
                                <span className="inline-flex items-center rounded-full border border-blue-200/30 bg-blue-300/10 px-3 py-1 text-[0.68rem] font-medium tracking-[0.2em] text-blue-100 uppercase">
                                    Your library
                                </span>
                                <h2 className="font-serif text-5xl leading-none tracking-[-0.06em] text-white">
                                    Find your next
                                    <br />
                                    great read.
                                </h2>
                                <p className="max-w-sm text-base leading-7 text-stone-200/80">
                                    Sign in to manage your collection and keep your library organized.
                                </p>
                            </div>

                            {quote && (
                                <div className="relative z-20 mt-auto max-w-md rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                                    <blockquote className="space-y-2 text-sm leading-6 text-stone-100/80">
                                        <p>&ldquo;{quote.message}&rdquo;</p>
                                        <footer className="text-xs tracking-[0.18em] text-blue-200 uppercase">{quote.author}</footer>
                                    </blockquote>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-background lg:bg-background flex items-center justify-center p-4 sm:p-6 lg:p-8">
                        <div className="auth-panel border-border w-full max-w-md rounded-[26px] border p-5 shadow-xl transition-shadow duration-300 hover:shadow-2xl sm:p-7">
                            <div className="mb-6 flex items-center justify-center lg:hidden">
                                <Link href={route('home')} className="text-foreground flex items-center gap-2 text-base font-semibold">
                                    <AppLogoIcon className="border-border bg-muted size-8 rounded-md border p-1.5" />
                                    AVB Library
                                </Link>
                            </div>

                            <div className="mb-6 space-y-2 text-left sm:text-center">
                                <h1 className="text-foreground text-2xl font-semibold tracking-[-0.04em]">{title}</h1>
                                {description && <p className="text-muted-foreground text-sm leading-6">{description}</p>}
                            </div>

                            {children}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

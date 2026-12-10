import type { ReactNode } from 'react';

type Accent = 'amber' | 'blue' | 'cyan' | 'emerald' | 'indigo' | 'lime' | 'orange' | 'rose' | 'sky' | 'teal' | 'violet';

type Props = {
    title: string;
    description: string;
    accent: Accent;
    children: ReactNode;
};

const accents: Record<Accent, { border: string; badge: string; glow: string }> = {
    amber: {
        border: 'border-t-amber-500',
        badge: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
        glow: 'from-amber-500/10',
    },
    blue: {
        border: 'border-t-blue-500',
        badge: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
        glow: 'from-blue-500/10',
    },
    cyan: {
        border: 'border-t-cyan-500',
        badge: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
        glow: 'from-cyan-500/10',
    },
    emerald: {
        border: 'border-t-emerald-500',
        badge: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
        glow: 'from-emerald-500/10',
    },
    indigo: {
        border: 'border-t-indigo-500',
        badge: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
        glow: 'from-indigo-500/10',
    },
    lime: {
        border: 'border-t-lime-500',
        badge: 'bg-lime-500/10 text-lime-700 dark:text-lime-300',
        glow: 'from-lime-500/10',
    },
    orange: {
        border: 'border-t-orange-500',
        badge: 'bg-orange-500/10 text-orange-700 dark:text-orange-300',
        glow: 'from-orange-500/10',
    },
    rose: {
        border: 'border-t-rose-500',
        badge: 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
        glow: 'from-rose-500/10',
    },
    sky: {
        border: 'border-t-sky-500',
        badge: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
        glow: 'from-sky-500/10',
    },
    teal: {
        border: 'border-t-teal-500',
        badge: 'bg-teal-500/10 text-teal-700 dark:text-teal-300',
        glow: 'from-teal-500/10',
    },
    violet: {
        border: 'border-t-violet-500',
        badge: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
        glow: 'from-violet-500/10',
    },
};

export default function ResourceFormPanel({ title, description, accent, children }: Props) {
    const color = accents[accent];

    return (
        <div className="flex w-full justify-center p-4 md:p-8">
            <section className={`w-full max-w-3xl overflow-hidden rounded-xl border border-t-4 ${color.border} bg-card shadow-sm`}>
                <header className={`bg-gradient-to-br ${color.glow} to-transparent px-6 py-5 md:px-8`}>
                    <span className={`mb-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ${color.badge}`}>
                        Library workspace
                    </span>
                    <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                    <p className="text-muted-foreground mt-1 text-sm">{description}</p>
                </header>
                <div className="border-t p-6 md:p-8">
                    <div className="mx-auto w-full max-w-2xl">{children}</div>
                </div>
            </section>
        </div>
    );
}

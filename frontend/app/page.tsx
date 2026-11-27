import type { Metadata } from 'next';
import Link from 'next/link';
import { LogoMark } from '@/components/ui/logo';
import { ArrowBigUp, ArrowRight, Check, EyeOff, Hash, ShieldCheck } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export const metadata: Metadata = { alternates: { canonical: '/' } };

const SAMPLE = [
    { text: 'Will the midterm cover chapter 7?', pinned: true },
    { text: 'Can you go over the proof of the master theorem again?' },
    { text: 'Are lecture slides going to be posted today?' },
];

const FEATURES = [
    { icon: EyeOff, title: 'Fully anonymous', desc: 'Students ask freely without revealing who they are. Honest questions, real conversations.', wide: true },
    { icon: ShieldCheck, title: 'Moderated queue', desc: 'Approve, reject, edit or pin every question before it goes live.' },
    { icon: Hash, title: 'Just a code away', desc: 'One short code or a QR scan. No app, no sign-up for your audience.' },
    { icon: ArrowBigUp, title: 'Best questions rise', desc: 'Students upvote what they want answered, so the question the room cares about most is always on top.', wide: true },
];
// 3-col bento: wide+narrow, then narrow+wide. Keep an even count so no card sits alone.

const STEPS = ['Create an event and share the code', 'Students ask anonymously from their phones', 'You approve and answer on the big screen'];

export default function HomePage() {
    return (
        <div className="min-h-screen overflow-hidden">

            <nav className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
                <div className="flex items-center gap-2.5">
                    <LogoMark className="h-7 w-7" />
                    <span className="font-display text-2xl">VaultQ</span>
                </div>
                <div className="flex items-center gap-2">
                    <Link href="/admin/login" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>Sign in</Link>
                    <Link href="/admin/signup" className={buttonVariants({ size: 'sm' })}>Sign up</Link>
                </div>
            </nav>

            <main className="relative">
                <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 pb-24 pt-14 lg:grid-cols-2 lg:pt-24">
                    <div className="animate-fade-in">
                        <Badge tone="primary" className="mb-6">Live Q&amp;A · Anonymous · Moderated</Badge>
                        <h1 className="font-display text-5xl leading-[1.05] tracking-tight sm:text-6xl">Questions worth <mark className="bg-highlight px-1.5 text-foreground">asking</mark>, answered in the room.</h1>
                        <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
                            Let your class ask anonymously. You review, surface the best, and keep the conversation focused. No noise, no chaos.
                        </p>
                        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                            <Link href="/join" className={buttonVariants({ size: 'lg' })}>Join an event <ArrowRight className="h-4 w-4" /></Link>
                            <Link href="/admin/signup" className={buttonVariants({ variant: 'outline', size: 'lg' })}>Host an event</Link>
                        </div>
                    </div>

                    {/* static product preview */}
                    <div aria-hidden className="relative animate-slide-up">
                        <div className="rounded-xl border-2 border-foreground bg-card p-5 shadow-hard-lg lg:rotate-1">
                            <div className="mb-4 flex items-center justify-between text-xs text-muted-foreground">
                                <span className="font-display text-lg text-foreground">CS101 Guest Lecture</span>
                                <span className="flex items-center gap-1.5"><span className="h-2 w-2 animate-pulse2 rounded-full bg-emerald-500" /> Live</span>
                            </div>
                            <ul className="space-y-3">
                                {SAMPLE.map(q => (
                                    <li key={q.text} className={cn('rounded-lg border-2 border-foreground p-4 text-sm leading-relaxed', q.pinned ? 'bg-highlight-soft' : 'bg-card')}>
                                        {q.pinned && <Badge tone="primary" className="mb-2">Now answering</Badge>}
                                        <p>{q.text}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </section>

                <section className="mx-auto max-w-6xl px-6 pb-24">
                    <div className="grid gap-4 md:grid-cols-3">
                        {FEATURES.map(({ icon: Icon, title, desc, wide }) => (
                            <div key={title} className={cn('rounded-lg border-2 border-foreground bg-card p-7 shadow-hard transition hover:-translate-y-0.5 hover:shadow-hard-lg', wide && 'md:col-span-2')}>
                                <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-lg border-2 border-foreground bg-highlight text-foreground"><Icon className="h-5 w-5" /></div>
                                <h2 className="font-display text-2xl">{title}</h2>
                                <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="mx-auto max-w-6xl px-6 pb-24">
                    <h2 className="font-display mb-8 text-4xl">How it works</h2>
                    <ol className="grid gap-6 md:grid-cols-3">
                        {STEPS.map((s, i) => (
                            <li key={s} className="flex gap-4 border-t border-border pt-5">
                                <span className="font-display text-3xl text-primary">{i + 1}</span>
                                <p className="text-sm leading-relaxed text-muted-foreground">{s}</p>
                            </li>
                        ))}
                    </ol>
                </section>

                <section className="mx-auto max-w-6xl px-6 pb-24">
                    <div className="flex flex-col items-start justify-between gap-6 rounded-xl border-2 border-foreground bg-highlight p-8 shadow-hard-lg sm:flex-row sm:items-center sm:p-12">
                        <div>
                            <p className="mb-1 text-xs uppercase tracking-widest text-muted-foreground">For organisers</p>
                            <h2 className="font-display text-4xl">Want to host an event?</h2>
                            <p className="mt-2 max-w-md text-sm text-muted-foreground">Create an event, share the code, and manage questions from your dashboard.</p>
                        </div>
                        <Link href="/admin/signup" className={cn(buttonVariants({ size: 'lg' }), 'shrink-0')}><Check className="h-4 w-4" /> Get started</Link>
                    </div>
                </section>
            </main>

            <footer className="pb-10 text-center text-xs text-muted-foreground">
                © {new Date().getFullYear()} VaultQ · Private moderated live Q&amp;A
            </footer>
        </div>
    );
}

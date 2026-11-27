import Link from 'next/link';
import { ArrowRight, Check, EyeOff, Hash, ShieldCheck } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const SAMPLE = [
    { text: 'Will the midterm cover chapter 7?', pinned: true },
    { text: 'Can you go over the proof of the master theorem again?' },
    { text: 'Are lecture slides going to be posted today?' },
];

const FEATURES = [
    { icon: EyeOff, title: 'Fully anonymous', desc: 'Students ask freely without revealing who they are. Honest questions, real conversations.', wide: true },
    { icon: ShieldCheck, title: 'Moderated queue', desc: 'Approve, reject, edit or pin every question before it goes live.' },
    { icon: Hash, title: 'Just a code away', desc: 'One short code or a QR scan. No app, no sign-up for your audience.' },
];

const STEPS = ['Create an event and share the code', 'Students ask anonymously from their phones', 'You approve and answer on the big screen'];

export default function HomePage() {
    return (
        <div className="min-h-screen overflow-hidden">
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[32rem] bg-[radial-gradient(60%_60%_at_50%_0%,hsl(var(--primary)/0.18),transparent)]" />

            <nav className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
                <div className="flex items-center gap-2.5">
                    <img src="/logo.png" alt="" className="h-7 w-7 object-contain" />
                    <span className="font-display text-2xl">VaultQ</span>
                </div>
                <Link href="/admin/login" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>Sign in</Link>
            </nav>

            <main className="relative">
                <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 pb-24 pt-14 lg:grid-cols-2 lg:pt-24">
                    <div className="animate-fade-in">
                        <Badge tone="primary" className="mb-6">Live Q&amp;A · Anonymous · Moderated</Badge>
                        <h1 className="font-display text-6xl leading-[1.02] sm:text-7xl">Questions worth <em className="text-primary">asking</em>, answered in the room.</h1>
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
                        <div className="rounded-3xl border border-border bg-card/70 p-5 shadow-2xl shadow-black/40 backdrop-blur">
                            <div className="mb-4 flex items-center justify-between text-xs text-muted-foreground">
                                <span className="font-display text-lg text-foreground">CS101 Guest Lecture</span>
                                <span className="flex items-center gap-1.5"><span className="h-2 w-2 animate-pulse2 rounded-full bg-emerald-400" /> Live</span>
                            </div>
                            <ul className="space-y-3">
                                {SAMPLE.map(q => (
                                    <li key={q.text} className={cn('rounded-2xl border bg-background/60 p-4 text-sm leading-relaxed', q.pinned ? 'border-primary/50' : 'border-border')}>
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
                            <div key={title} className={cn('rounded-2xl border border-border bg-card/60 p-7 transition hover:border-primary/40', wide && 'md:col-span-2')}>
                                <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary"><Icon className="h-5 w-5" /></div>
                                <h2 className="font-display text-3xl">{title}</h2>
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
                    <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-primary/25 bg-primary/10 p-8 sm:flex-row sm:items-center sm:p-12">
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

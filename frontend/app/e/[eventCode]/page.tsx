'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Loader2, Pin, SearchX, Send } from 'lucide-react';
import api from '@/lib/api';
import { connectSocket, disconnectSocket } from '@/lib/socket';
import { Event, Question } from '@/types';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const MAX = 500;
const schema = z.object({
    content: z.string().trim().min(5, 'Min 5 characters').max(MAX, `Max ${MAX} characters`),
});
type FormData = z.infer<typeof schema>;
type PageState = 'loading' | 'not_found' | 'ready';

const sortQuestions = (qs: Question[]) =>
    [...qs].sort((a, b) =>
        a.is_pinned !== b.is_pinned
            ? a.is_pinned ? -1 : 1
            : new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

export default function ParticipantPage({ params }: { params: { eventCode: string } }) {
    const { eventCode } = params;
    const [pageState, setPageState] = useState<PageState>('loading');
    const [event, setEvent] = useState<Event | null>(null);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [sent, setSent] = useState(false);
    const [serverError, setServerError] = useState('');

    const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
        resolver: zodResolver(schema),
    });
    const length = watch('content', '')?.length || 0;

    useEffect(() => {
        api.get<Event>(`/api/events/${eventCode}`)
            .then(r => { setEvent(r.data); setPageState('ready'); })
            .catch(() => setPageState('not_found'));
    }, [eventCode]);

    // Live feed of approved questions (same public endpoint + socket as the projector view)
    useEffect(() => {
        if (pageState !== 'ready') return;
        api.get<Question[]>(`/api/events/${eventCode}/display`)
            .then(r => setQuestions(sortQuestions(r.data)))
            .catch(() => { /* feed is optional; the composer still works */ });

        const socket = connectSocket();
        socket.emit('join:display', eventCode);
        const onVisible = (q: Question) =>
            setQuestions(prev => sortQuestions(prev.some(x => x.id === q.id) ? prev.map(x => x.id === q.id ? q : x) : [...prev, q]));
        const onGone = (q: { id: string }) => setQuestions(prev => prev.filter(x => x.id !== q.id));
        const onPinned = ({ id }: { id: string | null }) =>
            setQuestions(prev => sortQuestions(prev.map(q => ({ ...q, is_pinned: q.id === id }))));
        socket.on('question:visible', onVisible);
        socket.on('question:hidden', onGone);
        socket.on('question:removed', onGone);
        socket.on('question:pinned', onPinned);
        return () => {
            socket.off('question:visible', onVisible);
            socket.off('question:hidden', onGone);
            socket.off('question:removed', onGone);
            socket.off('question:pinned', onPinned);
            disconnectSocket();
        };
    }, [pageState, eventCode]);

    const onSubmit = async (data: FormData) => {
        setServerError('');
        try {
            await api.post(`/api/events/${eventCode}/questions`, { content: data.content });
            reset();
            setSent(true);
            setTimeout(() => setSent(false), 5000);
        } catch (err: unknown) {
            const e = err as { response?: { data?: { error?: string } } };
            setServerError(e.response?.data?.error || 'Submission failed. Please try again.');
        }
    };

    if (pageState === 'loading') {
        return (
            <main className="min-h-screen flex items-center justify-center text-muted-foreground" role="status">
                <Loader2 className="h-5 w-5 animate-spin mr-3" /> Loading event…
            </main>
        );
    }

    if (pageState === 'not_found') {
        return (
            <main className="min-h-screen flex items-center justify-center p-4">
                <div className="text-center max-w-sm">
                    <SearchX className="h-10 w-10 mx-auto mb-4 text-muted-foreground" />
                    <h1 className="font-display text-4xl mb-2">Event not found</h1>
                    <p className="text-muted-foreground mb-6">Check the code <span className="font-mono">{eventCode}</span> and try again.</p>
                    <Button onClick={() => { window.location.href = '/join'; }}>Re-enter code</Button>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen px-4 py-10 sm:py-16">
            <div className="mx-auto w-full max-w-xl">
                <header className="text-center mb-8 animate-fade-in">
                    <Badge tone="primary" className="font-mono mb-4">{eventCode}</Badge>
                    <h1 className="font-display text-4xl sm:text-5xl leading-tight">{event?.title}</h1>
                    <p className="text-muted-foreground text-sm mt-3">Ask anonymously. A moderator reviews every question before it appears.</p>
                </header>

                <Card className="p-5 sm:p-6 animate-slide-up">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
                        <label htmlFor="content" className="sr-only">Your question</label>
                        <Textarea
                            id="content"
                            rows={4}
                            placeholder="What would you like to ask?"
                            aria-invalid={!!errors.content}
                            {...register('content')}
                        />
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-destructive" role="alert">{errors.content?.message}</span>
                            <span className={`tabular-nums ${length > MAX - 50 ? 'text-amber-400' : 'text-muted-foreground'}`}>{length}/{MAX}</span>
                        </div>
                        {serverError && <p className="text-sm text-destructive" role="alert">{serverError}</p>}
                        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                            {isSubmitting ? 'Sending…' : 'Send question'}
                        </Button>
                        <p aria-live="polite" className="min-h-5 text-center text-sm text-emerald-400">
                            {sent && <span className="inline-flex items-center gap-1.5 animate-pop"><CheckCircle2 className="h-4 w-4" /> Sent! It will show below once approved.</span>}
                        </p>
                    </form>
                </Card>

                <section className="mt-10" aria-label="Approved questions">
                    <h2 className="text-xs uppercase tracking-widest text-muted-foreground mb-3">
                        Live questions {questions.length > 0 && <span className="tabular-nums">· {questions.length}</span>}
                    </h2>
                    {questions.length === 0 ? (
                        <p className="text-sm text-muted-foreground border border-dashed border-border rounded-2xl p-6 text-center">
                            Approved questions will appear here.
                        </p>
                    ) : (
                        <ul className="space-y-3" aria-live="polite">
                            {questions.map(q => (
                                <li key={q.id} className="animate-fade-in">
                                    <Card className={`p-4 ${q.is_pinned ? 'border-primary/50' : ''}`}>
                                        {q.is_pinned && <Badge tone="primary" className="mb-2"><Pin className="h-3 w-3" /> Pinned</Badge>}
                                        <p className="leading-relaxed">{q.content}</p>
                                    </Card>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </main>
    );
}

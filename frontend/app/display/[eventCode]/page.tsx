'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { QRCodeSVG } from 'qrcode.react';
import { ChevronUp, Pin } from 'lucide-react';
import api from '@/lib/api';
import { connectSocket, disconnectSocket } from '@/lib/socket';
import { Question } from '@/types';
import { Badge } from '@/components/ui/badge';

// Pinned first, then most votes, then oldest (same order as the API).
const sortQuestions = (qs: Question[]) =>
    [...qs].sort((a, b) =>
        a.is_pinned !== b.is_pinned ? (a.is_pinned ? -1 : 1)
        : (b.vote_count ?? 0) - (a.vote_count ?? 0)
        || new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );

const Votes = ({ n, className = '' }: { n: number; className?: string }) =>
    n > 0 ? <span className={`inline-flex items-center gap-1 rounded-full border-2 border-foreground bg-highlight px-3 py-1 font-bold tabular-nums text-foreground ${className}`}><ChevronUp className="h-4 w-4" />{n}</span> : null;

function JoinPanel({ eventCode, host, origin, compact }: { eventCode: string; host: string; origin: string; compact?: boolean }) {
    return (
        <div className="text-center">
            <div className="inline-block rounded-lg border-2 border-foreground bg-white p-4 shadow-hard">
                {/* viewBox scaling: size follows the container, no window.innerWidth needed */}
                <QRCodeSVG value={`${origin}/e/${eventCode}`} className="h-auto w-full" style={{ width: compact ? 'min(22vw, 22vh)' : 'min(40vw, 40vh)' }} />
            </div>
            <p className="font-display mt-5 text-[clamp(1.5rem,3vw,2.75rem)] leading-tight">Scan to ask a question</p>
            <p className="mt-2 text-muted-foreground text-[clamp(0.9rem,1.4vw,1.25rem)]">
                or go to <span className="text-foreground font-medium">{host}</span> and enter{' '}
                <span className="font-mono font-semibold text-primary tracking-widest">{eventCode}</span>
            </p>
        </div>
    );
}

export default function DisplayPage({ params }: { params: { eventCode: string } }) {
    const { eventCode } = params;
    const [questions, setQuestions] = useState<Question[]>([]);
    const [loading, setLoading] = useState(true);
    const [connected, setConnected] = useState(false);
    const [host, setHost] = useState('');
    const [origin, setOrigin] = useState('');

    const fetchQuestions = useCallback(async () => {
        try {
            const res = await api.get<Question[]>(`/api/events/${eventCode}/display`);
            setQuestions(sortQuestions(res.data));
        } catch { /* keep whatever we have; socket will refill */ }
        finally { setLoading(false); }
    }, [eventCode]);

    useEffect(() => {
        setHost(window.location.host);
        setOrigin(window.location.origin);
        fetchQuestions();
        const socket = connectSocket();
        const onConnect = () => { setConnected(true); socket.emit('join:display', eventCode); fetchQuestions(); };
        const onDisconnect = () => setConnected(false);
        socket.on('connect', onConnect);
        socket.on('disconnect', onDisconnect);
        if (socket.connected) onConnect();

        const onVisible = (q: Question) =>
            setQuestions(prev => sortQuestions(prev.some(x => x.id === q.id) ? prev.map(x => x.id === q.id ? q : x) : [...prev, q]));
        const onGone = (q: { id: string }) => setQuestions(prev => prev.filter(x => x.id !== q.id));
        const onVoted = ({ id, vote_count }: { id: string; vote_count: number }) =>
            setQuestions(prev => sortQuestions(prev.map(q => q.id === id ? { ...q, vote_count } : q)));
        const onPinned = ({ id }: { id: string | null }) =>
            setQuestions(prev => sortQuestions(prev.map(q => ({ ...q, is_pinned: q.id === id }))));

        socket.on('question:visible', onVisible);
        socket.on('question:hidden', onGone);
        socket.on('question:removed', onGone);
        socket.on('question:pinned', onPinned);
        socket.on('question:voted', onVoted);
        return () => {
            socket.off('connect', onConnect);
            socket.off('disconnect', onDisconnect);
            socket.off('question:visible', onVisible);
            socket.off('question:hidden', onGone);
            socket.off('question:removed', onGone);
            socket.off('question:pinned', onPinned);
            socket.off('question:voted', onVoted);
            disconnectSocket();
        };
    }, [fetchQuestions, eventCode]);

    const spotlight = questions[0];
    const queue = questions.slice(1);

    return (
        <main className="min-h-screen flex flex-col overflow-hidden cursor-none">
            <header className="flex items-center justify-between px-[4vw] py-4 border-b border-border">
                <div className="flex items-center gap-3">
                    <Image src="/logo.png" alt="" className="h-6 w-6 object-contain" width={24} height={24} />
                    <span className="font-display text-xl">VaultQ</span>
                    <Badge className="font-mono ml-2">{eventCode}</Badge>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground" role="status">
                    <span className={`h-2 w-2 rounded-full ${connected ? 'bg-emerald-500 animate-pulse2' : 'bg-red-500'}`} />
                    {connected ? 'Live' : 'Reconnecting…'}
                </div>
            </header>

            <div className="flex-1 flex items-center justify-center px-[4vw] py-8">
                {loading ? (
                    <p className="text-muted-foreground text-lg">Loading…</p>
                ) : !spotlight ? (
                    <JoinPanel eventCode={eventCode} host={host} origin={origin} />
                ) : (
                    <div className="w-full max-w-[1800px] grid gap-[3vw] lg:grid-cols-[1fr_auto] items-start">
                        <div className="min-w-0 space-y-[2.5vh]">
                            {/* Spotlight: the question currently being answered */}
                            <article key={spotlight.id} className="animate-pop rounded-xl border-[3px] border-foreground bg-highlight-soft p-[3vw] shadow-hard-lg">
                                <div className="mb-4 flex items-center gap-3 empty:hidden">
                                    {spotlight.is_pinned && <Badge tone="primary" className="text-sm"><Pin className="h-3.5 w-3.5" /> Now answering</Badge>}
                                    <Votes n={spotlight.vote_count} className="text-base" />
                                </div>
                                <p className="font-display text-[clamp(1.75rem,4vw,4rem)] leading-[1.15] break-words">{spotlight.content}</p>
                            </article>

                            {queue.length > 0 && (
                                <>
                                    <h2 className="text-xs uppercase tracking-widest text-muted-foreground pt-2">Up next · {queue.length}</h2>
                                    <ul className="space-y-3 max-h-[38vh] overflow-y-auto pr-2" aria-live="polite">
                                        {queue.map(q => (
                                            <li key={q.id} className="animate-fade-in rounded-lg border-2 border-foreground bg-card shadow-hard-sm px-[2vw] py-[1.5vh] text-[clamp(1rem,1.8vw,1.75rem)] leading-snug break-words">
                                                <div className="flex items-start justify-between gap-4"><span>{q.content}</span><Votes n={q.vote_count} className="shrink-0 text-sm" /></div>
                                            </li>
                                        ))}
                                    </ul>
                                </>
                            )}
                        </div>
                        <aside className="hidden lg:block sticky top-8"><JoinPanel eventCode={eventCode} host={host} origin={origin} compact /></aside>
                    </div>
                )}
            </div>

            <footer className="border-t border-border px-[4vw] py-3 text-center text-sm text-muted-foreground lg:hidden">
                Join at <span className="text-foreground">{host}</span> · Code <span className="font-mono text-primary">{eventCode}</span>
            </footer>
        </main>
    );
}

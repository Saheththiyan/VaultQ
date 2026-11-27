'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { connectSocket, disconnectSocket } from '@/lib/socket';
import { Question, Event } from '@/types';
import { ArrowLeft, Check, CheckCheck, ExternalLink, Loader2, LogOut, Pencil, Pin, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { Alert, Confirm } from '@/components/shared/Alert';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type Tab = 'PENDING' | 'APPROVED' | 'REJECTED' | 'ANSWERED';

const STATUS_TONE = { PENDING: 'warning', APPROVED: 'success', REJECTED: 'danger', ANSWERED: 'info' } as const;

function ActionButton({ label, icon, variant = 'secondary', loading, disabled, onClick }: {
    label: string; icon: React.ReactNode; variant?: 'primary' | 'secondary';
    loading: boolean; disabled: boolean; onClick: () => void;
}) {
    return (
        <Button size="sm" variant={variant} disabled={disabled} onClick={onClick}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon} {label}
        </Button>
    );
}

export default function EventModerationPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const { id } = params;
    const [event, setEvent] = useState<Event | null>(null);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [tab, setTab] = useState<Tab>('PENDING');
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editDraft, setEditDraft] = useState('');
    const [alert, setAlert] = useState<{ title: string; message: string; type: 'success' | 'error' | 'warning' | 'info' } | null>(null);
    const [confirmDialog, setConfirmDialog] = useState<{ title: string; message: string; onConfirm: () => void } | null>(null);

    const fetchData = useCallback(async () => {
        try {
            const [evRes, qRes] = await Promise.all([
                api.get<Event[]>(`/api/admin/events`).then(r => ({ data: r.data.find(e => e.id === id) })),
                api.get<Question[]>(`/api/admin/events/${id}/questions`),
            ]);
            setEvent(evRes.data || null);
            setQuestions(qRes.data);
        } catch { router.push('/admin/login'); }
        finally { setLoading(false); }
    }, [id, router]);

    useEffect(() => {
        fetchData();
        const socket = connectSocket();
        // rejoin on every (re)connect: rooms are lost when the socket drops
        const join = () => socket.emit('join:admin', id);
        socket.on('connect', join);
        if (socket.connected) join();
        const onNew = (q: Question) => setQuestions(prev => [q, ...prev]);
        const onUpdated = (q: Question) => setQuestions(prev => prev.map(x => x.id === q.id ? q : x));
        const onDeleted = ({ id: qid }: { id: string }) => setQuestions(prev => prev.filter(x => x.id !== qid));
        socket.on('question:new', onNew);
        socket.on('question:updated', onUpdated);
        socket.on('question:deleted', onDeleted);
        return () => { socket.off('connect', join); socket.off('question:new', onNew); socket.off('question:updated', onUpdated); socket.off('question:deleted', onDeleted); disconnectSocket(); };
    }, [fetchData, id]);

    const action = async (endpoint: string, qid: string) => {
        setActionLoading(qid + endpoint);
        try {
            const res = await api.patch<Question>(`/api/admin/questions/${qid}/${endpoint}`);
            setQuestions(prev => prev.map(q => q.id === qid ? res.data : q));
        } catch (err: unknown) {
            const e = err as { response?: { data?: { error?: string } } };
            setAlert({ title: 'Action Failed', message: e.response?.data?.error || 'Failed to perform action. Please try again.', type: 'error' });
        } finally { setActionLoading(null); }
    };

    const del = async (qid: string) => {
        setConfirmDialog({
            title: 'Delete Question',
            message: 'Are you sure you want to delete this question? This action cannot be undone.',
            onConfirm: async () => {
                setConfirmDialog(null);
                setActionLoading(qid + 'delete');
                try {
                    await api.delete(`/api/admin/questions/${qid}`);
                    setQuestions(prev => prev.filter(q => q.id !== qid));
                } catch {
                    setAlert({ title: 'Error', message: 'Failed to delete question. Please try again.', type: 'error' });
                } finally {
                    setActionLoading(null);
                }
            },
        });
    };

    const filtered = questions
        .filter(q => q.status === tab)
        .filter(q => !search || q.content.toLowerCase().includes(search.toLowerCase()))
        .sort((a, b) => Number(b.is_pinned) - Number(a.is_pinned)); // stable: keeps newest-first within each group

    const counts: Record<Tab, number> = {
        PENDING: questions.filter(q => q.status === 'PENDING').length,
        APPROVED: questions.filter(q => q.status === 'APPROVED').length,
        REJECTED: questions.filter(q => q.status === 'REJECTED').length,
        ANSWERED: questions.filter(q => q.status === 'ANSWERED').length,
    };

    const startEdit = (q: Question) => { setEditingId(q.id); setEditDraft(q.content); };
    const cancelEdit = () => { setEditingId(null); setEditDraft(''); };
    const saveEdit = async (qid: string) => {
        const trimmed = editDraft.trim();
        if (trimmed.length < 5) { setAlert({ title: 'Too short', message: 'Question must be at least 5 characters.', type: 'warning' }); return; }
        setActionLoading(qid + 'edit');
        try {
            const res = await api.patch<Question>(`/api/admin/questions/${qid}/edit`, { content: trimmed });
            setQuestions(prev => prev.map(q => q.id === qid ? res.data : q));
            cancelEdit();
        } catch (err: unknown) {
            const e = err as { response?: { data?: { error?: string } } };
            setAlert({ title: 'Edit Failed', message: e.response?.data?.error || 'Failed to save edit.', type: 'error' });
        } finally { setActionLoading(null); }
    };

    const logout = async () => { await api.post('/api/admin/logout'); router.push('/admin/login'); };

    const busy = (qid: string, ep: string) => actionLoading === qid + ep;
    const ab = (q: Question, ep: string) => ({ loading: busy(q.id, ep), disabled: !!actionLoading, onClick: () => action(ep, q.id) });

    return (
        <div className="min-h-screen">
            <header className="sticky top-0 z-10 border-b-2 border-foreground bg-background">
                <div className="mx-auto flex h-16 max-w-5xl items-center gap-3 px-4">
                    <Link href="/admin/dashboard" aria-label="Back to events" className={buttonVariants({ variant: 'ghost', size: 'sm' })}><ArrowLeft className="h-4 w-4" /></Link>
                    <div className="min-w-0 flex-1">
                        <h1 className="truncate font-semibold">{event?.title || 'Loading…'}</h1>
                        {event && <p className="font-mono text-xs text-muted-foreground">{event.event_code}</p>}
                    </div>
                    {event && (
                        <Link href={`/display/${event.event_code}`} target="_blank" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                            Display <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                    )}
                    <Button variant="ghost" size="sm" onClick={logout} className="hidden sm:inline-flex"><LogOut className="h-4 w-4" /> Sign out</Button>
                </div>
            </header>

            <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div role="tablist" className="grid grid-cols-4 gap-1 rounded-lg border-2 border-foreground bg-card p-1 shadow-hard-sm sm:flex">
                        {(['PENDING', 'APPROVED', 'REJECTED', 'ANSWERED'] as Tab[]).map(t => (
                            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
                                className={cn('flex flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-lg px-1 py-2 text-xs font-medium transition sm:flex-row sm:gap-2 sm:px-4 sm:text-sm',
                                    tab === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}>
                                {t.charAt(0) + t.slice(1).toLowerCase()}
                                <span className={cn('rounded-full px-1.5 text-xs tabular-nums', tab === t ? 'bg-white/20' : 'bg-secondary')}>{counts[t]}</span>
                            </button>
                        ))}
                    </div>
                    <div className="relative sm:w-64">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <label htmlFor="q-search" className="sr-only">Search questions</label>
                        <Input id="q-search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search questions…" className="pl-9" />
                    </div>
                </div>

                {loading ? (
                    <div className="space-y-3" aria-busy="true">{[0, 1, 2].map(i => <div key={i} className="h-24 animate-pulse2 rounded-lg border-2 border-foreground/20 bg-card" />)}</div>
                ) : filtered.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border py-20 text-center text-muted-foreground">
                        No {tab.toLowerCase()} questions{search ? ' matching your search' : ''}.
                    </div>
                ) : (
                    <ul className="space-y-3">
                        {filtered.map(q => (
                            <li key={q.id} className="animate-fade-in">
                                <Card className="group p-4">
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                                        <div className="min-w-0 flex-1">
                                            {editingId === q.id ? (
                                                <div className="space-y-2">
                                                    <Textarea value={editDraft} onChange={e => setEditDraft(e.target.value)} rows={3} aria-label="Edit question" />
                                                    <div className="flex gap-2">
                                                        <Button size="sm" disabled={!!actionLoading} onClick={() => saveEdit(q.id)}>
                                                            {busy(q.id, 'edit') ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Save
                                                        </Button>
                                                        <Button size="sm" variant="secondary" disabled={!!actionLoading} onClick={cancelEdit}>Cancel</Button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex items-start gap-2">
                                                    <p className="flex-1 leading-relaxed">{q.content}</p>
                                                    {(q.status === 'PENDING' || q.status === 'APPROVED') && (
                                                        <button onClick={() => startEdit(q)} disabled={!!actionLoading} aria-label="Edit question"
                                                            className="rounded-lg p-2.5 -m-1.5 text-muted-foreground transition hover:text-primary focus-visible:opacity-100 disabled:opacity-0 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100">
                                                            <Pencil className="h-4 w-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                            <div className="mt-3 flex items-center gap-3">
                                                <Badge tone={STATUS_TONE[q.status]}>{q.status.charAt(0) + q.status.slice(1).toLowerCase()}</Badge>
                                                {q.is_pinned && <Badge tone="primary"><Pin className="h-3 w-3" /> Pinned</Badge>}
                                                <time className="text-xs text-muted-foreground">{new Date(q.created_at).toLocaleTimeString()}</time>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                                            {q.status === 'PENDING' && (<>
                                                <ActionButton {...ab(q, 'approve')} label="Approve" icon={<Check className="h-4 w-4" />} variant="primary" />
                                                <ActionButton {...ab(q, 'reject')} label="Reject" icon={<X className="h-4 w-4" />} />
                                            </>)}
                                            {q.status === 'APPROVED' && (<>
                                                <ActionButton {...ab(q, 'pin')} label={q.is_pinned ? 'Unpin' : 'Pin'} icon={<Pin className="h-4 w-4" />} variant={q.is_pinned ? 'primary' : 'secondary'} />
                                                <ActionButton {...ab(q, 'mark-answered')} label="Answered" icon={<CheckCheck className="h-4 w-4" />} />
                                                <ActionButton {...ab(q, 'reject')} label="Reject" icon={<X className="h-4 w-4" />} />
                                            </>)}
                                            {q.status === 'REJECTED' && <ActionButton {...ab(q, 'approve')} label="Re-approve" icon={<RotateCcw className="h-4 w-4" />} />}
                                            <Button size="sm" variant="ghost" disabled={!!actionLoading} onClick={() => del(q.id)} aria-label="Delete question"
                                                className="text-muted-foreground hover:text-destructive">
                                                {busy(q.id, 'delete') ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            </li>
                        ))}
                    </ul>
                )}
            </main>

            {alert && <Alert title={alert.title} message={alert.message} type={alert.type} onClose={() => setAlert(null)} />}
            {confirmDialog && <Confirm title={confirmDialog.title} message={confirmDialog.message} onConfirm={confirmDialog.onConfirm} onCancel={() => setConfirmDialog(null)} />}
        </div>
    );
}

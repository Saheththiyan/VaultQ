'use client';

import { useState, useEffect, useCallback } from 'react';
import NextImage from 'next/image';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import api from '@/lib/api';
import { Event } from '@/types';
import * as Dialog from '@radix-ui/react-dialog';
import { Download, ExternalLink, LogOut, Plus, QrCode, Trash2, Loader2, Copy } from 'lucide-react';
import { Alert, Confirm } from '@/components/shared/Alert';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function AdminDashboard() {
    const router = useRouter();
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [title, setTitle] = useState('');
    const [error, setError] = useState('');
    const [qrModal, setQrModal] = useState<Event | null>(null);
    const [alert, setAlert] = useState<{ title: string; message: string; type: 'success' | 'error' | 'warning' | 'info' } | null>(null);
    const [confirmDialog, setConfirmDialog] = useState<{ title: string; message: string; onConfirm: () => void } | null>(null);

    const fetchEvents = useCallback(async () => {
        try {
            const res = await api.get<Event[]>('/api/admin/events');
            setEvents(res.data);
        } catch {
            router.push('/admin/login');
        } finally {
            setLoading(false);
        }
    }, [router]);

    useEffect(() => { fetchEvents(); }, [fetchEvents]);

    const createEvent = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;
        setCreating(true);
        setError('');
        try {
            const res = await api.post<Event>('/api/admin/events', { title: title.trim() });
            setEvents((prev) => [res.data, ...prev]);
            setTitle('');
        } catch (err: unknown) {
            const e = err as { response?: { data?: { error?: string } } };
            setError(e.response?.data?.error || 'Failed to create event');
        } finally {
            setCreating(false);
        }
    };

    const deleteEvent = async (id: string) => {
        setConfirmDialog({
            title: 'Delete Event',
            message: 'Are you sure you want to delete this event and all its questions? This action cannot be undone.',
            onConfirm: async () => {
                setConfirmDialog(null);
                try {
                    await api.delete(`/api/admin/events/${id}`);
                    setEvents((prev) => prev.filter((ev) => ev.id !== id));
                } catch {
                    setAlert({ title: 'Error', message: 'Failed to delete event. Please try again.', type: 'error' });
                }
            },
        });
    };

    const logout = async () => {
        await api.post('/api/admin/logout');
        router.push('/admin/login');
    };

    const origin = typeof window !== 'undefined' ? window.location.origin : '';

    const downloadQR = () => {
        if (!qrModal) return;
        
        // Get the SVG element
        const svg = document.querySelector('#qr-code-svg') as SVGElement;
        if (!svg) return;

        // Create a canvas
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set canvas size (add padding)
        const padding = 40;
        const qrSize = 200;
        canvas.width = qrSize + padding * 2;
        canvas.height = qrSize + padding * 2;

        // Fill white background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Convert SVG to image
        const svgData = new XMLSerializer().serializeToString(svg);
        const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);

        const img = new Image();
        img.onload = () => {
            // Draw the QR code with padding
            ctx.drawImage(img, padding, padding, qrSize, qrSize);
            
            // Convert canvas to blob and download
            canvas.toBlob((blob) => {
                if (!blob) return;
                const downloadUrl = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = downloadUrl;
                link.download = `${qrModal.event_code}-qr.png`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(downloadUrl);
            }, 'image/png');
            
            URL.revokeObjectURL(url);
        };
        img.src = url;
    };

    const copyLink = (ev: Event) => navigator.clipboard?.writeText(`${origin}/e/${ev.event_code}`)
        .then(() => setAlert({ title: 'Link copied', message: `${origin}/e/${ev.event_code}`, type: 'success' }))
        .catch(() => setAlert({ title: 'Copy failed', message: 'Copy the link manually from the QR dialog.', type: 'warning' }));

    return (
        <div className="min-h-screen">
            <header className="sticky top-0 z-10 border-b-2 border-foreground bg-background">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
                    <div className="flex items-center gap-3">
                        <NextImage src="/logo.png" alt="" className="h-7 w-7 object-contain" width={28} height={28} />
                        <span className="font-display text-2xl">VaultQ</span>
                    </div>
                    <Button variant="ghost" size="sm" onClick={logout}><LogOut className="h-4 w-4" /> Sign out</Button>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
                <div className="mb-10">
                    <h1 className="font-display text-4xl sm:text-5xl">Your events</h1>
                    <p className="mt-2 text-muted-foreground text-sm">{events.length} event{events.length === 1 ? '' : 's'}</p>
                </div>

                <Card className="mb-10 p-5">
                    <form onSubmit={createEvent} className="flex flex-col gap-3 sm:flex-row">
                        <label htmlFor="title" className="sr-only">Event title</label>
                        <Input id="title" value={title} onChange={e => setTitle(e.target.value)} placeholder="New event title, e.g. CS101 Guest Lecture" className="sm:flex-1" />
                        <Button type="submit" disabled={creating || !title.trim()}>
                            {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                            {creating ? 'Creating…' : 'Create event'}
                        </Button>
                    </form>
                    {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
                </Card>

                {loading ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
                        {[0, 1, 2].map(i => <div key={i} className="h-44 animate-pulse2 rounded-lg border-2 border-foreground/20 bg-card" />)}
                    </div>
                ) : events.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border py-20 text-center text-muted-foreground">
                        No events yet. Create your first one above.
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {events.map(ev => (
                            <Card key={ev.id} className="group p-5 transition hover:-translate-y-0.5 hover:shadow-hard-lg">
                                <div className="mb-4 flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <h2 className="truncate font-semibold">{ev.title}</h2>
                                        <p className="mt-0.5 text-xs text-muted-foreground">{new Date(ev.created_at).toLocaleDateString()}</p>
                                    </div>
                                    <Badge tone={ev.is_active ? 'success' : 'neutral'}>{ev.is_active ? 'Active' : 'Inactive'}</Badge>
                                </div>

                                <div className="mb-4 flex items-center gap-2">
                                    <code className="flex-1 rounded-lg bg-secondary px-3 py-2 font-mono text-sm tracking-widest text-primary">{ev.event_code}</code>
                                    <Button variant="secondary" size="sm" onClick={() => copyLink(ev)} aria-label="Copy join link"><Copy className="h-4 w-4" /></Button>
                                    <Button variant="secondary" size="sm" onClick={() => setQrModal(ev)} aria-label="Show QR code"><QrCode className="h-4 w-4" /></Button>
                                </div>

                                <div className="flex gap-2">
                                    <Link href={`/admin/event/${ev.id}`} className={cn(buttonVariants({ variant: 'primary', size: 'sm' }), 'flex-1')}>Moderate</Link>
                                    <Link href={`/display/${ev.event_code}`} target="_blank" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                                        Display <ExternalLink className="h-3.5 w-3.5" />
                                    </Link>
                                    <Button variant="ghost" size="sm" onClick={() => deleteEvent(ev.id)} aria-label="Delete event" className="text-destructive hover:text-destructive">
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </main>

            <Dialog.Root open={!!qrModal} onOpenChange={o => !o && setQrModal(null)}>
                <Dialog.Portal>
                    <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/40 animate-fade-in" />
                    <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-lg border-2 border-foreground bg-card p-8 text-center shadow-hard-lg animate-pop focus:outline-none">
                        {qrModal && (
                            <>
                                <Dialog.Title className="font-display text-3xl">{qrModal.title}</Dialog.Title>
                                <Dialog.Description className="mb-6 mt-1 text-sm text-muted-foreground">Scan to submit a question</Dialog.Description>
                                <div className="mb-4 inline-block rounded-lg border-2 border-foreground bg-white p-4">
                                    <QRCodeSVG id="qr-code-svg" value={`${origin}/e/${qrModal.event_code}`} size={200} />
                                </div>
                                <p className="mb-1 font-mono text-lg font-bold tracking-widest text-primary">{qrModal.event_code}</p>
                                <p className="mb-6 break-all text-xs text-muted-foreground">{origin}/e/{qrModal.event_code}</p>
                                <div className="flex gap-2">
                                    <Button className="flex-1" onClick={downloadQR}><Download className="h-4 w-4" /> Download</Button>
                                    <Button variant="secondary" className="flex-1" onClick={() => setQrModal(null)}>Close</Button>
                                </div>
                            </>
                        )}
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>

            {alert && <Alert title={alert.title} message={alert.message} type={alert.type} onClose={() => setAlert(null)} />}
            {confirmDialog && <Confirm title={confirmDialog.title} message={confirmDialog.message} onConfirm={confirmDialog.onConfirm} onCancel={() => setConfirmDialog(null)} />}
        </div>
    );
}

'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

type AlertType = 'success' | 'error' | 'warning' | 'info';
const ICONS = {
    success: { Icon: CheckCircle2, cls: 'bg-emerald-200 text-emerald-950' },
    error: { Icon: XCircle, cls: 'bg-red-200 text-red-950' },
    warning: { Icon: AlertTriangle, cls: 'bg-amber-200 text-amber-950' },
    info: { Icon: Info, cls: 'bg-highlight text-foreground' },
};

function Modal({ title, message, icon, onClose, children }: {
    title: string; message: string; icon: AlertType; onClose: () => void; children: React.ReactNode;
}) {
    const { Icon, cls } = ICONS[icon];
    return (
        <Dialog.Root open onOpenChange={o => !o && onClose()}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/40 animate-fade-in" />
                <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border-2 border-foreground bg-card p-6 shadow-hard-lg animate-pop focus:outline-none">
                    <div className="flex items-start gap-4">
                        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border-2 border-foreground ${cls}`}><Icon className="h-5 w-5" /></div>
                        <div className="min-w-0">
                            <Dialog.Title className="font-display text-lg">{title}</Dialog.Title>
                            <Dialog.Description className="mt-1 text-sm text-muted-foreground">{message}</Dialog.Description>
                        </div>
                    </div>
                    <div className="mt-6 flex gap-3">{children}</div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}

export function Alert({ title, message, type = 'info', onClose }: { title: string; message: string; type?: AlertType; onClose: () => void }) {
    return <Modal title={title} message={message} icon={type} onClose={onClose}><Button className="w-full" onClick={onClose}>OK</Button></Modal>;
}

export function Confirm({ title, message, confirmText = 'Confirm', cancelText = 'Cancel', type = 'danger', onConfirm, onCancel }: {
    title: string; message: string; confirmText?: string; cancelText?: string; type?: 'danger' | 'warning' | 'info';
    onConfirm: () => void; onCancel: () => void;
}) {
    return (
        <Modal title={title} message={message} icon={type === 'danger' ? 'error' : type} onClose={onCancel}>
            <Button variant="secondary" className="flex-1" onClick={onCancel}>{cancelText}</Button>
            <Button variant={type === 'danger' ? 'destructive' : 'primary'} className="flex-1" onClick={onConfirm}>{confirmText}</Button>
        </Modal>
    );
}

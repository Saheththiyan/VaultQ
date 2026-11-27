'use client';

import { useState, FormEvent } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Hash } from 'lucide-react';
import Breadcrumb from '@/components/shared/Breadcrumb';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

export default function JoinPage() {
    const router = useRouter();
    const [code, setCode] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const trimmed = code.trim().toUpperCase();
        if (trimmed.length < 3) {
            setError(trimmed ? 'Event codes are at least 3 characters.' : 'Please enter an event code.');
            return;
        }
        router.push(`/e/${trimmed}`);
    };

    return (
        <main className="min-h-screen flex flex-col items-center justify-center p-4">
            <Breadcrumb className="absolute top-6 left-6" items={[{ label: 'Home', href: '/' }, { label: 'Join an Event' }]} />

            <div className="w-full max-w-md animate-fade-in">
                <div className="text-center mb-8">
                    <Link href="/"><Image src="/logo.png" alt="VaultQ" className="w-12 h-12 object-contain mx-auto mb-5" width={48} height={48} /></Link>
                    <h1 className="font-display text-5xl">Join an event</h1>
                    <p className="text-muted-foreground text-sm mt-3">Enter the code shared by your host</p>
                </div>

                <Card className="p-6 sm:p-8">
                    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                        <label htmlFor="event-code" className="block text-sm font-medium">Event code</label>
                        <div className="relative">
                            <Hash className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                            <Input
                                id="event-code"
                                value={code}
                                onChange={e => { setCode(e.target.value.toUpperCase()); if (error) setError(''); }}
                                placeholder="ABC123"
                                maxLength={20}
                                autoComplete="off"
                                autoCapitalize="characters"
                                autoFocus
                                aria-invalid={!!error}
                                className="h-12 pl-10 font-mono text-base tracking-[0.2em]"
                            />
                        </div>
                        {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
                        <Button type="submit" size="lg" className="w-full">Go to event <ArrowRight className="h-4 w-4" /></Button>
                    </form>
                </Card>

                <p className="text-center text-sm text-muted-foreground mt-6">
                    Hosting an event?{' '}
                    <Link href="/admin/login" className="text-primary hover:underline font-medium">Sign in here</Link>
                </p>
            </div>
        </main>
    );
}

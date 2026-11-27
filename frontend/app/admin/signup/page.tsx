'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { authApi } from '@/lib/api';
import { AuthShell } from '@/components/ui/auth-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';

export default function AdminSignup() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (password !== confirmPassword) { setError('Passwords do not match'); return; }
        if (password.length < 8) { setError('Password must be at least 8 characters'); return; }
        setLoading(true);
        try {
            await authApi.signup(email, password);
            router.push('/admin/dashboard');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Signup failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthShell crumb="Sign Up" title="Create your account" subtitle="Sign up to host your own events">
            <form onSubmit={handleSubmit} className="space-y-5">
                {error && <p role="alert" className="rounded-lg border-2 border-foreground bg-red-200 px-4 py-3 text-sm font-medium text-red-950">{error}</p>}
                <div className="space-y-1.5">
                    <label htmlFor="email" className="text-sm font-medium">Email</label>
                    <Input id="email" type="email" required autoComplete="email" placeholder="admin@example.com" value={email} onChange={e => setEmail(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                    <label htmlFor="password" className="text-sm font-medium">Password</label>
                    <PasswordInput id="password" required autoComplete="new-password" placeholder="At least 8 characters" value={password} onChange={e => setPassword(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                    <label htmlFor="confirmPassword" className="text-sm font-medium">Confirm password</label>
                    <PasswordInput id="confirmPassword" required autoComplete="new-password" placeholder="••••••••" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={loading}>
                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                    {loading ? 'Creating account…' : 'Sign up'}
                </Button>
                <p className="text-center text-sm text-muted-foreground">
                    Already have an account? <Link href="/admin/login" className="text-primary hover:underline font-medium">Sign in</Link>
                </p>
            </form>
        </AuthShell>
    );
}

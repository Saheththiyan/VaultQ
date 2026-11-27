'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import api from '@/lib/api';
import { AuthShell } from '@/components/ui/auth-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';

const schema = z.object({
    email: z.string().email('Invalid email'),
    password: z.string().min(6, 'Min 6 characters'),
});
type FormData = z.infer<typeof schema>;

export default function AdminLoginPage() {
    const router = useRouter();
    const [error, setError] = useState('');
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema) });

    const onSubmit = async (data: FormData) => {
        setError('');
        try {
            await api.post('/api/admin/login', data);
            router.push('/admin/dashboard');
        } catch (err: unknown) {
            const e = err as { response?: { data?: { error?: string } } };
            setError(e.response?.data?.error || 'Login failed');
        }
    };

    return (
        <AuthShell crumb="Sign In" title="Welcome back" subtitle="Sign in to manage your events">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                {error && <p role="alert" className="rounded-lg border-2 border-foreground bg-red-200 px-4 py-3 text-sm font-medium text-red-950">{error}</p>}
                <div className="space-y-1.5">
                    <label htmlFor="email" className="text-sm font-medium">Email</label>
                    <Input id="email" type="email" autoComplete="email" placeholder="admin@example.com" aria-invalid={!!errors.email} {...register('email')} />
                    {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                </div>
                <div className="space-y-1.5">
                    <label htmlFor="password" className="text-sm font-medium">Password</label>
                    <PasswordInput id="password" autoComplete="current-password" placeholder="••••••••" aria-invalid={!!errors.password} {...register('password')} />
                    {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    {isSubmitting ? 'Signing in…' : 'Sign in'}
                </Button>
                <p className="text-center text-sm text-muted-foreground">
                    Don&apos;t have an account? <Link href="/admin/signup" className="text-primary hover:underline font-medium">Sign up</Link>
                </p>
            </form>
        </AuthShell>
    );
}

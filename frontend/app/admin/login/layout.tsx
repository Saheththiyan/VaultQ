import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Sign in',
    description: 'Sign in to VaultQ to manage your events and moderate live Q&A sessions.',
    alternates: { canonical: '/admin/login' },
    robots: {
        index: true,
        follow: true,
    },
};

export default function AdminLoginLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}

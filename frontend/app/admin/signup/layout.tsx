import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Sign up',
    description: 'Create a free VaultQ host account to run anonymous, moderated live Q&A in your lectures and events.',
    alternates: { canonical: '/admin/signup' },
    robots: {
        index: true,
        follow: true,
    },
};

export default function AdminSignupLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}

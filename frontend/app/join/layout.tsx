import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Join an event',
    description: 'Enter the event code from your host to ask questions anonymously and upvote the ones you want answered. No app or account needed.',
    alternates: { canonical: '/join' },
};

export default function JoinLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}

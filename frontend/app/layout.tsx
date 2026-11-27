import type { Metadata } from 'next';
import { Archivo_Black, Space_Grotesk } from 'next/font/google';
import './globals.css';

const sans = Space_Grotesk({ subsets: ['latin'], variable: '--font-sans' });
const display = Archivo_Black({ subsets: ['latin'], weight: '400', variable: '--font-display' });

export const metadata: Metadata = {
    title: {
        default: 'VaultQ - Private Moderated Live Q&A Platform',
        template: '%s | VaultQ',
    },
    description:
        'VaultQ is a private, moderated live Q&A platform for events, webinars, and conferences. Submit questions anonymously, vote on the best ones, and let hosts keep the conversation focused.',
    keywords: [
        'VaultQ',
        'Q&A platform',
        'live Q&A',
        'moderated questions',
        'event Q&A',
        'audience engagement',
        'anonymous questions',
        'real-time voting',
        'webinar Q&A',
        'conference questions',
    ],
    authors: [{ name: 'VaultQ Team' }],
    creator: 'VaultQ',
    publisher: 'VaultQ',
    formatDetection: {
        email: false,
        address: false,
        telephone: false,
    },
    metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'),
    icons: {
        icon: [{ url: '/logo.svg', type: 'image/svg+xml' }, { url: '/icon-48.png', sizes: '48x48', type: 'image/png' }],
        apple: '/apple-touch-icon.png',
    },
    openGraph: {
        title: 'VaultQ - Private Moderated Live Q&A Platform',
        description:
            'Real-time Q&A platform for events and webinars. Engage your audience with professional moderated questions.',
        url: '/',
        siteName: 'VaultQ',
        images: [
            {
                url: '/og.png',
                width: 1200,
                height: 630,
                alt: 'VaultQ - Live Q&A Platform',
            },
        ],
        locale: 'en_US',
        type: 'website',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'VaultQ - Private Moderated Live Q&A Platform',
        description: 'Real-time Q&A platform for events and webinars',
        images: ['/og.png'],
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    verification: {
        // Add your verification tokens here when available
        // google: 'your-google-verification-token',
        // yandex: 'your-yandex-verification-token',
        // bing: 'your-bing-verification-token',
    },
};

const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'VaultQ',
    description: 'Private moderated live Q&A platform for events, webinars, and conferences.',
    url: process.env.NEXT_PUBLIC_BASE_URL || 'https://vaultq.cse23.org',
    potentialAction: {
        '@type': 'SearchAction',
        target: {
            '@type': 'EntryPoint',
            urlTemplate: `${process.env.NEXT_PUBLIC_BASE_URL || 'https://vaultq.cse23.org'}/e/{event_code}`,
        },
        'query-input': 'required name=event_code',
    },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className={`${sans.variable} ${display.variable}`}>
            <body className="font-sans">
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
                />
                {children}
            </body>
        </html>
    );
}

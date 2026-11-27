import type { Metadata, Viewport } from 'next';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';
import { Archivo_Black, Space_Grotesk } from 'next/font/google';
import './globals.css';

const sans = Space_Grotesk({ subsets: ['latin'], variable: '--font-sans' });
const display = Archivo_Black({ subsets: ['latin'], weight: '400', variable: '--font-display' });

export const metadata: Metadata = {
    title: {
        default: 'VaultQ: Anonymous, Moderated Live Q&A for Classes and Events',
        template: '%s | VaultQ',
    },
    description: SITE_DESCRIPTION,
    applicationName: SITE_NAME,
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
        'classroom Q&A',
        'lecture questions',
        'student questions',
        'Slido alternative',
    ],
    authors: [{ name: 'VaultQ Team' }],
    creator: 'VaultQ',
    publisher: 'VaultQ',
    formatDetection: {
        email: false,
        address: false,
        telephone: false,
    },
    metadataBase: new URL(SITE_URL),
    icons: {
        icon: [{ url: '/logo.svg', type: 'image/svg+xml' }, { url: '/icon-48.png', sizes: '48x48', type: 'image/png' }],
        apple: '/apple-touch-icon.png',
    },
    openGraph: {
        title: 'VaultQ: Anonymous, Moderated Live Q&A',
        description: 'Students ask anonymously, upvote the best questions, and the host approves what goes on the big screen.',
        url: '/',
        siteName: 'VaultQ',
        images: [
            {
                url: '/og.png',
                width: 1200,
                height: 630,
                alt: 'VaultQ logo: a yellow Q whose tail is a blue tick',
            },
        ],
        locale: 'en_US',
        type: 'website',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'VaultQ: Anonymous, Moderated Live Q&A',
        description: 'Students ask anonymously, upvote the best questions, and the host approves what goes on the big screen.',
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
        google: 'cC8CEhWcrQs0T9NIXVMHKzIOovy7aazbY9SC5_diktQ',
    },
};

export const viewport: Viewport = {
    themeColor: '#FBFBF8',
};

const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
        { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: SITE_NAME, description: SITE_DESCRIPTION, publisher: { '@id': `${SITE_URL}/#org` }, inLanguage: 'en' },
        { '@type': 'Organization', '@id': `${SITE_URL}/#org`, name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/icon-512.png` },
        {
            '@type': 'WebApplication',
            name: SITE_NAME,
            url: SITE_URL,
            description: SITE_DESCRIPTION,
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'Any (web browser)',
            browserRequirements: 'Requires JavaScript',
            featureList: ['Anonymous questions', 'Moderation queue', 'Upvoting', 'Live projector display', 'QR code join'],
        },
    ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className={`${sans.variable} ${display.variable}`}>
            <body className="font-sans">
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
                />
                {children}
            </body>
        </html>
    );
}

import type { MetadataRoute } from 'next';
import { SITE_DESCRIPTION, SITE_NAME } from '@/lib/site';

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: `${SITE_NAME}: live, moderated Q&A`,
        short_name: SITE_NAME,
        description: SITE_DESCRIPTION,
        start_url: '/join',
        display: 'standalone',
        background_color: '#FBFBF8',
        theme_color: '#FBFBF8',
        icons: [
            { src: '/logo.svg', sizes: 'any', type: 'image/svg+xml' },
            { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
    };
}

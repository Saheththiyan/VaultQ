import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
    const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
        url: `${SITE_URL}${path}`,
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority,
    });
    return [page('', 1), page('/join', 0.9), page('/admin/signup', 0.8), page('/admin/login', 0.6)];
}

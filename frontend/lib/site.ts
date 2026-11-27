// Single source for absolute URLs (canonicals, sitemap, robots, JSON-LD). Set NEXT_PUBLIC_BASE_URL per environment.
export const SITE_URL = (process.env.NEXT_PUBLIC_BASE_URL || 'https://vaultq.cse23.org').replace(/\/$/, '');
export const SITE_NAME = 'VaultQ';
export const SITE_DESCRIPTION =
    'VaultQ is a free-to-join, moderated live Q&A tool for lectures, classes and events. Students ask anonymously from their phones, upvote the best questions, and hosts approve what appears on the big screen.';

import { cn } from '@/lib/utils';

// VaultQ mark: a highlighter-yellow Q whose tail is a blue tick (question in, moderator approves).
// Keep in sync with public/logo.svg, which is the same drawing with literal colours for favicons/exports.
export function LogoMark({ className, title }: { className?: string; title?: string }) {
    return (
        <svg viewBox="7 3 57 57" className={cn('shrink-0', className)} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
            <circle cx="29" cy="28" r="19" fill="hsl(var(--highlight))" stroke="hsl(var(--foreground))" strokeWidth="4" />
            <circle cx="29" cy="28" r="9.5" fill="hsl(var(--card))" stroke="hsl(var(--foreground))" strokeWidth="4" />
            <path d="M33 41 L40.5 49.5 L57 30" fill="none" stroke="hsl(var(--foreground))" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M33 41 L40.5 49.5 L57 30" fill="none" stroke="hsl(var(--primary))" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

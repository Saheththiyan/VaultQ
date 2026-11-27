import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium', {
    variants: {
        tone: {
            neutral: 'bg-secondary text-secondary-foreground',
            primary: 'bg-primary/15 text-primary',
            success: 'bg-emerald-500/15 text-emerald-400',
            warning: 'bg-amber-500/15 text-amber-400',
            danger: 'bg-red-500/15 text-red-400',
            info: 'bg-sky-500/15 text-sky-400',
        },
    },
    defaultVariants: { tone: 'neutral' },
});

export function Badge({ className, tone, ...props }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
    return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

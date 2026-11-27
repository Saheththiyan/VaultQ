import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva('inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-foreground px-2.5 py-0.5 text-xs font-bold', {
    variants: {
        tone: {
            neutral: 'bg-card text-foreground',
            primary: 'bg-highlight text-foreground',
            success: 'bg-emerald-200 text-emerald-950',
            warning: 'bg-amber-200 text-amber-950',
            danger: 'bg-red-200 text-red-950',
            info: 'bg-sky-200 text-sky-950',
        },
    },
    defaultVariants: { tone: 'neutral' },
});

export function Badge({ className, tone, ...props }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
    return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

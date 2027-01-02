import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Compact monospaced tag for MIME types and target formats in tables.
 */
export function FormatTag({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <span
            className={cn(
                'rounded border border-border bg-muted/50 px-1.5 py-px font-mono text-[10px] font-medium text-foreground/70',
                className,
            )}
        >
            {children}
        </span>
    );
}

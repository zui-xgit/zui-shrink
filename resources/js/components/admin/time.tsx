import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import {
    formatDateTime,
    formatFullDateTime,
    formatRelativeTime,
} from '@/lib/format';

/**
 * Fixed-locale UTC formatters give identical output on the SSR server and
 * the client during hydration, avoiding time-zone/locale mismatches.
 */
const utcShortFormatter = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
});

const utcFullFormatter = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'UTC',
});

function toValidDate(value: string): Date | null {
    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
}

interface TimeProps {
    value: string | null | undefined;
    /**
     * `date` shows an absolute date/time. `relative` shows "x ago" after
     * mount and the UTC date as its SSR/first-paint fallback.
     */
    variant?: 'date' | 'relative';
    /**
     * What a relative value renders before hydration. `date` keeps the
     * timestamp visible; `blank` reserves the line without duplicating an
     * adjacent date.
     */
    fallback?: 'date' | 'blank';
    className?: string;
}

export function Time({
    value,
    variant = 'date',
    fallback = 'date',
    className,
}: TimeProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!value) {
        return <span className={className}>—</span>;
    }

    const date = toValidDate(value);

    if (!date) {
        return <span className={className}>—</span>;
    }

    const stableShort = utcShortFormatter.format(date);
    const stableFull = utcFullFormatter.format(date);

    let content: string;
    let title = stableFull;

    if (mounted) {
        content =
            variant === 'relative'
                ? formatRelativeTime(value)
                : formatDateTime(value);
        title = formatFullDateTime(value);
    } else if (variant === 'relative' && fallback === 'blank') {
        content = '';
    } else {
        content = stableShort;
    }

    return (
        <time dateTime={value} title={title} className={cn(className)}>
            {content}
        </time>
    );
}

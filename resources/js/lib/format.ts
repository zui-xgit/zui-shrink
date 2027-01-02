const BYTE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

const RELATIVE_UNITS: Array<{
    unit: Intl.RelativeTimeFormatUnit;
    seconds: number;
}> = [
    { unit: 'minute', seconds: 60 },
    { unit: 'hour', seconds: 60 * 60 },
    { unit: 'day', seconds: 60 * 60 * 24 },
    { unit: 'week', seconds: 60 * 60 * 24 * 7 },
    { unit: 'month', seconds: 60 * 60 * 24 * 30.44 },
    { unit: 'year', seconds: 60 * 60 * 24 * 365.25 },
];

const relativeFormatter = new Intl.RelativeTimeFormat(undefined, {
    numeric: 'auto',
});

/**
 * Format a byte count with compact, human-readable units.
 */
export function formatBytes(
    bytes: number | null | undefined,
    fractionDigits?: number,
): string {
    if (bytes === null || bytes === undefined || Number.isNaN(bytes)) {
        return '—';
    }

    if (bytes === 0) {
        return '0 B';
    }

    const sign = bytes < 0 ? '-' : '';
    const value = Math.abs(bytes);
    const unitIndex = Math.min(
        BYTE_UNITS.length - 1,
        Math.floor(Math.log(value) / Math.log(1024)),
    );
    const scaled = value / Math.pow(1024, unitIndex);
    const digits =
        fractionDigits ??
        (unitIndex === 0 ? 0 : scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2);

    return `${sign}${scaled.toFixed(digits)} ${BYTE_UNITS[unitIndex]}`;
}

/**
 * Format an integer with the user's locale grouping.
 */
export function formatNumber(value: number | null | undefined): string {
    if (value === null || value === undefined || Number.isNaN(value)) {
        return '—';
    }

    return new Intl.NumberFormat(undefined, {
        maximumFractionDigits: 0,
    }).format(value);
}

/**
 * Clamp a part/whole ratio to the 0-100 range.
 */
export function formatPercent(part: number, total: number): number {
    if (total <= 0) {
        return 0;
    }

    return Math.max(0, Math.min(100, (part / total) * 100));
}

/**
 * Short date (e.g. "Dec 31") for hints and card footers.
 */
export function formatDate(iso: string | null | undefined): string {
    if (!iso) {
        return '—';
    }

    const date = toDate(iso);

    if (!date) {
        return '—';
    }

    return new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
    }).format(date);
}

/**
 * Format an average processing duration in milliseconds,
 * e.g. "333 ms", "1.5 s" or "2m 5s".
 */
export function formatDurationMs(
    milliseconds: number | null | undefined,
): string {
    if (
        milliseconds === null ||
        milliseconds === undefined ||
        Number.isNaN(milliseconds)
    ) {
        return '—';
    }

    if (milliseconds < 1000) {
        return `${Math.round(milliseconds)} ms`;
    }

    const seconds = milliseconds / 1000;

    if (seconds < 60) {
        return `${seconds >= 10 ? Math.round(seconds) : seconds.toFixed(1)} s`;
    }

    const minutes = Math.floor(seconds / 60);
    const remaining = Math.round(seconds % 60);

    return `${minutes}m ${remaining}s`;
}

/**
 * Format a conversion duration in seconds, e.g. "<1s", "12s" or "2m 5s".
 */
export function formatDurationSeconds(
    seconds: number | null | undefined,
): string {
    if (seconds === null || seconds === undefined || Number.isNaN(seconds)) {
        return '—';
    }

    if (seconds < 1) {
        return '<1s';
    }

    if (seconds < 60) {
        return `${Math.round(seconds)}s`;
    }

    const minutes = Math.floor(seconds / 60);
    const remaining = Math.max(0, Math.round(seconds % 60));

    return `${minutes}m ${remaining}s`;
}

/**
 * Format a rounded success rate, e.g. "66.7%".
 */
export function formatSuccessRate(rate: number | null | undefined): string {
    if (rate === null || rate === undefined || Number.isNaN(rate)) {
        return '—';
    }

    return `${rate.toFixed(1)}%`;
}

/**
 * Compact date/time, e.g. "Dec 31, 16:31".
 */
export function formatDateTime(iso: string | null | undefined): string {
    const date = toDate(iso);

    if (!date) {
        return '—';
    }

    return new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

/**
 * Full date/time for tooltips, e.g. "Dec 31, 2026, 4:31 PM".
 */
export function formatFullDateTime(iso: string | null | undefined): string {
    const date = toDate(iso);

    if (!date) {
        return '—';
    }

    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(date);
}

/**
 * Human-friendly relative time, e.g. "12 minutes ago".
 */
export function formatRelativeTime(
    iso: string | null | undefined,
    now: number = Date.now(),
): string {
    const date = toDate(iso);

    if (!date) {
        return '—';
    }

    const elapsedSeconds = (date.getTime() - now) / 1000;
    const absSeconds = Math.abs(elapsedSeconds);

    if (absSeconds < 45) {
        return 'just now';
    }

    let chosen = RELATIVE_UNITS[0];

    for (const candidate of RELATIVE_UNITS) {
        if (absSeconds >= candidate.seconds) {
            chosen = candidate;
        }
    }

    const value = Math.round(elapsedSeconds / chosen.seconds);

    return relativeFormatter.format(value, chosen.unit);
}

/**
 * Return the first segment of a UUID for compact display.
 */
export function shortUuid(uuid: string | null | undefined): string {
    if (!uuid) {
        return '—';
    }

    return uuid.split('-')[0] ?? uuid.slice(0, 8);
}

function toDate(iso: string | null | undefined): Date | null {
    if (!iso) {
        return null;
    }

    const date = new Date(iso);

    return Number.isNaN(date.getTime()) ? null : date;
}

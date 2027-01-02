import { cn } from '@/lib/utils';
import { SOFT_BADGE_CLASSES, type SoftBadgeTone } from './tones';
import type { HealthReport } from './types';

export type HealthLevel = 'idle' | 'healthy' | 'busy' | 'warning' | 'critical';

export interface HealthState {
    level: HealthLevel;
    label: string;
    description: string;
}

/**
 * A queued record older than this is treated as a stalled pipeline. In the
 * current synchronous converter pending rows normally only linger when a
 * request was interrupted, so a short threshold is intentional.
 */
export const STALE_QUEUE_MINUTES = 15;

const LEVEL_TONES: Record<HealthLevel, SoftBadgeTone> = {
    idle: 'neutral',
    healthy: 'emerald',
    busy: 'sky',
    warning: 'amber',
    critical: 'red',
};

const LEVEL_DOT_CLASSES: Record<HealthLevel, string> = {
    idle: 'bg-muted-foreground',
    healthy: 'bg-emerald-500',
    busy: 'bg-sky-500',
    warning: 'bg-amber-500',
    critical: 'bg-red-500',
};

const PULSING_LEVELS: ReadonlySet<HealthLevel> = new Set(['busy', 'critical']);

export function HealthBadge({
    level,
    label,
}: {
    level: HealthLevel;
    label: string;
}) {
    return (
        <span
            className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
                SOFT_BADGE_CLASSES[LEVEL_TONES[level]],
            )}
        >
            <span
                aria-hidden="true"
                className={cn(
                    'size-1.5 rounded-full',
                    LEVEL_DOT_CLASSES[level],
                    PULSING_LEVELS.has(level) && 'animate-pulse',
                )}
            />
            {label}
        </span>
    );
}

export function oldestQueuedAgeInMinutes(report: HealthReport): number | null {
    if (!report.oldest_queued_at || !report.generated_at) {
        return null;
    }

    const generated = new Date(report.generated_at).getTime();
    const queued = new Date(report.oldest_queued_at).getTime();

    if (Number.isNaN(generated) || Number.isNaN(queued)) {
        return null;
    }

    return Math.floor((generated - queued) / 60_000);
}

export function isQueueStalled(report: HealthReport): boolean {
    const minutes = oldestQueuedAgeInMinutes(report);

    return minutes !== null && minutes >= STALE_QUEUE_MINUTES;
}

/**
 * Derive the overall pipeline health from raw aggregate counts. All inputs
 * come from the report, so the result is stable across server and client.
 */
export function deriveHealthState(report: HealthReport): HealthState {
    const { counts, failed_last_24h: failed24h } = report;
    const queued = counts.pending + counts.processing;

    if (counts.total === 0) {
        return {
            level: 'idle',
            label: 'No activity yet',
            description:
                'No image conversions have been recorded. The pipeline will report here once users start converting images.',
        };
    }

    if (isQueueStalled(report)) {
        return {
            level: 'critical',
            label: 'Queue stalled',
            description: `${queued} conversion${queued === 1 ? ' is' : 's are'} queued, and the oldest has been waiting for over ${STALE_QUEUE_MINUTES} minutes. The worker or conversion process may be interrupted.`,
        };
    }

    if (failed24h > 0) {
        return {
            level: 'warning',
            label: 'Recent failures',
            description: `${failed24h} conversion${failed24h === 1 ? ' failed' : 's failed'} in the last 24 hours. Review the failure list below for patterns.`,
        };
    }

    if (queued > 0) {
        return {
            level: 'busy',
            label: 'Queue active',
            description: `${queued} conversion${queued === 1 ? ' is' : 's are'} currently queued or processing.`,
        };
    }

    if (counts.failed > 0) {
        return {
            level: 'healthy',
            label: 'Operational',
            description: `The queue is clear and no failures occurred in the last 24 hours. ${counts.failed} historical failure${counts.failed === 1 ? ' is' : 's are'} retained below.`,
        };
    }

    return {
        level: 'healthy',
        label: 'All systems normal',
        description:
            'Every recorded conversion completed successfully and the queue is empty.',
    };
}

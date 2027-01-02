export type StatTone =
    | 'sky'
    | 'violet'
    | 'emerald'
    | 'amber'
    | 'red'
    | 'neutral';

export type SoftBadgeTone =
    | 'sky'
    | 'violet'
    | 'emerald'
    | 'amber'
    | 'red'
    | 'neutral';

export const STAT_TONE_CLASSES: Record<StatTone, string> = {
    sky: 'bg-sky-500/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400',
    violet: 'bg-violet-500/10 text-violet-600 dark:bg-violet-400/10 dark:text-violet-400',
    emerald:
        'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400',
    amber: 'bg-amber-500/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
    red: 'bg-red-500/10 text-red-600 dark:bg-red-400/10 dark:text-red-400',
    neutral: 'bg-muted text-muted-foreground',
};

export const SOFT_BADGE_CLASSES: Record<SoftBadgeTone, string> = {
    sky: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-400',
    violet: 'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-400',
    emerald:
        'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400',
    amber: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400',
    red: 'border-red-200 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400',
    neutral: 'border-border bg-muted/50 text-muted-foreground dark:bg-muted/40',
};

import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { STAT_TONE_CLASSES, type StatTone } from './tones';

interface StatCardProps {
    label: string;
    value: ReactNode;
    hint?: ReactNode;
    icon: LucideIcon;
    tone?: StatTone;
    iconClassName?: string;
}

export function StatCard({
    label,
    value,
    hint,
    icon: Icon,
    tone = 'sky',
    iconClassName,
}: StatCardProps) {
    return (
        <Card className="gap-0 p-5">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-sm font-medium text-muted-foreground">
                        {label}
                    </p>
                    <p className="mt-1.5 text-3xl font-semibold tracking-tight tabular-nums">
                        {value}
                    </p>
                </div>
                <span
                    aria-hidden="true"
                    className={cn(
                        'flex size-10 shrink-0 items-center justify-center rounded-lg',
                        STAT_TONE_CLASSES[tone],
                    )}
                >
                    <Icon className={cn('size-5', iconClassName)} />
                </span>
            </div>
            {hint ? (
                <div className="mt-3 text-xs leading-relaxed text-muted-foreground">
                    {hint}
                </div>
            ) : null}
        </Card>
    );
}

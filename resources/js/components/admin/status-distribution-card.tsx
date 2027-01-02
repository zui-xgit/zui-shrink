import type { ReactNode } from 'react';
import { Cell, Pie, PieChart } from 'recharts';
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    type ChartConfig,
} from '@/components/ui/chart';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { formatPercent } from '@/lib/format';
import { AdminCardHeader } from './card-section';

export type StatusDistributionKey =
    | 'success'
    | 'processing'
    | 'pending'
    | 'failed';

const STATUS_CONFIG = {
    success: { label: 'Success', color: '#10b981' },
    processing: { label: 'Processing', color: '#0ea5e9' },
    pending: { label: 'Pending', color: '#fbbf24' },
    failed: { label: 'Failed', color: '#ef4444' },
} satisfies ChartConfig;

const STATUS_DOT_CLASSES: Record<StatusDistributionKey, string> = {
    success: 'bg-emerald-500',
    processing: 'bg-sky-500',
    pending: 'bg-amber-400',
    failed: 'bg-red-500',
};

const DEFAULT_KEYS: StatusDistributionKey[] = [
    'success',
    'processing',
    'pending',
    'failed',
];

interface StatusDistributionCardProps {
    counts: Partial<Record<StatusDistributionKey, number>>;
    total: number;
    keys?: StatusDistributionKey[];
    description?: string;
    badge?: ReactNode;
    className?: string;
}

/**
 * Shared status donut chart and legend used by Overview and Health.
 */
export function StatusDistributionCard({
    counts,
    total,
    keys = DEFAULT_KEYS,
    description = 'Share of all recorded conversions by state.',
    badge,
    className,
}: StatusDistributionCardProps) {
    const entries = keys.map((key) => ({
        key,
        label: STATUS_CONFIG[key].label,
        count: counts[key] ?? 0,
        dotClassName: STATUS_DOT_CLASSES[key],
    }));

    const visible = entries.filter((entry) => entry.count > 0);
    const donutData = visible.map((entry) => ({
        name: entry.label,
        value: entry.count,
    }));

    return (
        <Card className={cn('gap-0 py-0', className)}>
            <AdminCardHeader
                title="Status distribution"
                description={description}
                action={badge}
                className="border-b-0 p-5 pb-4"
            />
            <CardContent className="p-5 pt-0">
                {total > 0 ? (
                    <div className="flex flex-col items-center gap-6">
                        <div className="relative h-[200px] w-[200px]">
                            <ChartContainer
                                config={STATUS_CONFIG}
                                className="h-[200px] w-[200px]"
                            >
                                <PieChart>
                                    <ChartTooltip
                                        content={<ChartTooltipContent />}
                                    />
                                    <Pie
                                        data={donutData}
                                        dataKey="value"
                                        nameKey="name"
                                        innerRadius={58}
                                        outerRadius={88}
                                        paddingAngle={2}
                                    >
                                        {visible.map((entry) => (
                                            <Cell
                                                key={entry.key}
                                                fill={`var(--color-${entry.key})`}
                                            />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ChartContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-2xl font-semibold tabular-nums">
                                    {total}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    total
                                </span>
                            </div>
                        </div>
                        <ul className="w-full space-y-2.5">
                            {entries.map((entry) => (
                                <li
                                    key={entry.key}
                                    className="flex items-center justify-between gap-3 rounded-lg border bg-card px-3 py-2"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <span
                                            aria-hidden="true"
                                            className={cn(
                                                'size-2 shrink-0 rounded-full',
                                                entry.dotClassName,
                                            )}
                                        />
                                        <span className="truncate text-xs text-muted-foreground">
                                            {entry.label}
                                        </span>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-semibold tabular-nums">
                                            {entry.count}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {Math.round(
                                                formatPercent(
                                                    entry.count,
                                                    total,
                                                ),
                                            )}
                                            %
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        No data available.
                    </p>
                )}
            </CardContent>
        </Card>
    );
}

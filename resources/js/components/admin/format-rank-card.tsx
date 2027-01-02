import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { AdminCardHeader } from './card-section';
import type { NameCount } from './types';

interface FormatRankCardProps {
    title: string;
    description?: string;
    items: NameCount[];
    total: number;
    mono?: boolean;
    indicatorClassName?: string;
}

export function FormatRankCard({
    title,
    description,
    items,
    total,
    mono = false,
    indicatorClassName,
}: FormatRankCardProps) {
    return (
        <Card className="gap-0 py-0">
            <AdminCardHeader
                title={title}
                description={description}
                className="border-b-0 p-5 pb-4"
            />
            <CardContent className="p-5 pt-0">
                {items.length > 0 ? (
                    <ul className="space-y-4">
                        {items.map((item) => {
                            const percent =
                                total > 0 ? (item.count / total) * 100 : 0;

                            return (
                                <li key={item.label} className="space-y-1.5">
                                    <div className="flex items-baseline justify-between gap-3 text-sm">
                                        <span
                                            className={cn(
                                                'truncate font-medium',
                                                mono && 'font-mono text-[13px]',
                                            )}
                                        >
                                            {item.label}
                                        </span>
                                        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                                            {item.count} · {Math.round(percent)}
                                            %
                                        </span>
                                    </div>
                                    <Progress
                                        value={percent}
                                        className={cn(
                                            'h-1.5',
                                            indicatorClassName,
                                        )}
                                    />
                                </li>
                            );
                        })}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        No data available.
                    </p>
                )}
            </CardContent>
        </Card>
    );
}

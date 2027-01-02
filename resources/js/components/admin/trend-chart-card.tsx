import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Card, CardContent } from '@/components/ui/card';
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    type ChartConfig,
} from '@/components/ui/chart';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import { AdminCardHeader } from './card-section';
import type { TrendPoint } from './types';

interface TrendChartCardProps {
    points: TrendPoint[];
    className?: string;
}

export function TrendChartCard({ points, className }: TrendChartCardProps) {
    const [range, setRange] = useState<7 | 30>(7);

    const visiblePoints = range === 7 ? points.slice(-7) : points;
    const hasData = visiblePoints.some((point) => point.count > 0);

    const chartConfig = {
        count: {
            label: 'Conversions',
            theme: {
                light: '#2c6eb5',
                dark: '#5b9ee2',
            },
        },
    } satisfies ChartConfig;

    return (
        <Card className={cn('gap-0 py-0', className)}>
            <AdminCardHeader
                title="Conversion volume"
                description={`Daily conversion count over the last ${range} days.`}
                action={
                    <ToggleGroup
                        type="single"
                        variant="outline"
                        size="sm"
                        value={String(range)}
                        onValueChange={(value) => {
                            if (value === '7' || value === '30') {
                                setRange(value === '7' ? 7 : 30);
                            }
                        }}
                    >
                        <ToggleGroupItem value="7" className="text-xs">
                            7 days
                        </ToggleGroupItem>
                        <ToggleGroupItem value="30" className="text-xs">
                            30 days
                        </ToggleGroupItem>
                    </ToggleGroup>
                }
                className="border-b-0 p-5 pb-4"
            />
            <CardContent className="p-5 pt-0">
                {hasData ? (
                    <ChartContainer
                        config={chartConfig}
                        className="h-[240px] w-full"
                    >
                        <BarChart
                            data={visiblePoints}
                            margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
                        >
                            <CartesianGrid
                                vertical={false}
                                strokeDasharray="3 3"
                                stroke="var(--border)"
                            />
                            <XAxis
                                dataKey="label"
                                tickLine={false}
                                axisLine={false}
                                tickMargin={8}
                                minTickGap={32}
                            />
                            <YAxis
                                width={32}
                                tickLine={false}
                                axisLine={false}
                                tickMargin={4}
                                allowDecimals={false}
                            />
                            <ChartTooltip
                                cursor={false}
                                content={<ChartTooltipContent />}
                            />
                            <Bar
                                dataKey="count"
                                fill="var(--color-count)"
                                radius={[6, 6, 0, 0]}
                                maxBarSize={40}
                            />
                        </BarChart>
                    </ChartContainer>
                ) : (
                    <div className="flex h-[240px] w-full items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
                        No conversions in this period.
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

import { Head, usePage } from '@inertiajs/react';
import {
    ArrowRightLeft,
    BadgeCheck,
    CalendarDays,
    CalendarRange,
    Images,
    Timer,
} from 'lucide-react';
import { Link } from '@inertiajs/react';
import { AdminPage } from '@/components/admin/admin-page';
import { EmptyState } from '@/components/admin/empty-state';
import { FormatRankCard } from '@/components/admin/format-rank-card';
import { AdminPageHeader } from '@/components/admin/page-header';
import { StatCard } from '@/components/admin/stat-card';
import { StatusDistributionCard } from '@/components/admin/status-distribution-card';
import { TrendChartCard } from '@/components/admin/trend-chart-card';
import type { OverviewPageProps } from '@/components/admin/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { home } from '@/routes';
import { overview } from '@/routes/admin';
import {
    formatDate,
    formatDurationMs,
    formatNumber,
    formatSuccessRate,
} from '@/lib/format';

export default function AdminOverview() {
    const { stats } = usePage<OverviewPageProps>().props;

    const isEmpty = stats.total_conversions === 0;

    return (
        <>
            <Head title="Overview" />
            <AdminPage>
                <AdminPageHeader
                    title="Overview"
                    description="Conversion activity, processing performance, and format breakdowns for all recorded conversions."
                    updatedAt={stats.generated_at}
                />

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        label="Conversions today"
                        value={formatNumber(stats.conversions_today)}
                        hint="Created since the start of today."
                        icon={CalendarDays}
                        tone="sky"
                    />
                    <StatCard
                        label="Conversions this week"
                        value={formatNumber(stats.conversions_this_week)}
                        hint={`Created since ${formatDate(stats.week_starts_at)}.`}
                        icon={CalendarRange}
                        tone="violet"
                    />
                    <StatCard
                        label="Success rate"
                        value={formatSuccessRate(stats.success_rate)}
                        hint={`${stats.success_count} of ${stats.total_conversions} conversions succeeded.`}
                        icon={BadgeCheck}
                        tone="emerald"
                    />
                    <StatCard
                        label="Average processing time"
                        value={formatDurationMs(stats.avg_processing_ms)}
                        hint="Average created_at to updated_at for successful rows."
                        icon={Timer}
                        tone="amber"
                    />
                </div>

                {isEmpty ? (
                    <Card className="gap-0 py-0">
                        <CardContent className="p-0">
                            <EmptyState
                                icon={Images}
                                iconClassName="size-14 rounded-2xl"
                                title="No conversions recorded yet"
                                description="Once images are converted, today's volume, success rate, average processing time, and the format breakdowns will show up here."
                                action={
                                    <Button asChild>
                                        <Link href={home()}>
                                            <ArrowRightLeft
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                            Convert your first images
                                        </Link>
                                    </Button>
                                }
                                className="py-16"
                            />
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        <div className="grid gap-4 xl:grid-cols-3">
                            <TrendChartCard
                                points={stats.trend}
                                className="xl:col-span-2"
                            />
                            <StatusDistributionCard
                                keys={['success', 'pending', 'failed']}
                                counts={{
                                    success: stats.success_count,
                                    pending: stats.pending_count,
                                    failed: stats.failed_count,
                                }}
                                total={stats.total_conversions}
                            />
                        </div>
                        <div className="grid gap-4 lg:grid-cols-2">
                            <FormatRankCard
                                title="Top source formats"
                                description="Most common source mime types."
                                items={stats.top_sources}
                                total={stats.total_conversions}
                                mono
                                indicatorClassName="[&>[data-slot=progress-indicator]]:bg-sky-500"
                            />
                            <FormatRankCard
                                title="Top target formats"
                                description="Most common target output formats."
                                items={stats.top_targets}
                                total={stats.total_conversions}
                                indicatorClassName="[&>[data-slot=progress-indicator]]:bg-emerald-500"
                            />
                        </div>
                    </>
                )}
            </AdminPage>
        </>
    );
}

AdminOverview.layout = {
    breadcrumbs: [
        {
            title: 'Overview',
            href: overview(),
        },
    ],
};

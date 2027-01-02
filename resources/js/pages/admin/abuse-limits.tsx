import { Head, router } from '@inertiajs/react';
import {
    Activity,
    AlertCircle,
    AlertTriangle,
    ArrowDownWideNarrow,
    CheckCircle2,
    Clock,
    File,
    FileWarning,
    Flame,
    HardDrive,
    History,
    Layers,
    Minus,
    ShieldCheck,
    TrendingDown,
    TrendingUp,
    XCircle,
    type LucideIcon,
} from 'lucide-react';
import { AdminPage } from '@/components/admin/admin-page';
import { AdminCardHeader } from '@/components/admin/card-section';
import { EmptyState } from '@/components/admin/empty-state';
import { FormatTag } from '@/components/admin/format-tag';
import { AdminPageHeader } from '@/components/admin/page-header';
import { RefreshButton } from '@/components/admin/refresh-button';
import { SoftBadge, StatusBadge } from '@/components/admin/status-badge';
import { StatCard } from '@/components/admin/stat-card';
import { Time } from '@/components/admin/time';
import { SOFT_BADGE_CLASSES } from '@/components/admin/tones';
import type {
    AbuseLimitsPageProps,
    AbuseLimitsThresholds,
    ActivityEvent,
    BatchRow,
    BatchSort,
} from '@/components/admin/types';
import { Card } from '@/components/ui/card';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
    formatBytes,
    formatNumber,
    formatPercent,
    shortUuid,
} from '@/lib/format';
import { cn } from '@/lib/utils';
import { abuseLimits } from '@/routes/admin';

function Trend({
    current,
    previous,
    danger = false,
}: {
    current: number;
    previous: number;
    danger?: boolean;
}) {
    const diff = current - previous;
    const Icon = diff > 0 ? TrendingUp : diff < 0 ? TrendingDown : Minus;

    const chipTone =
        diff === 0
            ? 'bg-muted text-muted-foreground'
            : danger
              ? diff > 0
                  ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                  : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              : 'bg-blue-500/10 text-blue-600 dark:text-blue-400';

    return (
        <span className="flex flex-wrap items-center gap-1.5">
            <span
                className={cn(
                    'inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[11px] font-semibold tabular-nums',
                    chipTone,
                )}
            >
                <Icon className="size-3" aria-hidden="true" />
                {diff === 0
                    ? '0'
                    : `${diff > 0 ? '+' : ''}${formatNumber(diff)}`}
            </span>
            <span>vs {formatNumber(previous)} in previous hour</span>
        </span>
    );
}

function isHighVolumeBatch(
    batch: BatchRow,
    thresholds: AbuseLimitsThresholds,
): boolean {
    return (
        batch.file_count >= thresholds.high_volume_batch_files ||
        batch.total_input_bytes >= thresholds.high_volume_batch_bytes
    );
}

function BatchRowItem({
    batch,
    thresholds,
}: {
    batch: BatchRow;
    thresholds: AbuseLimitsThresholds;
}) {
    const highVolume = isHighVolumeBatch(batch, thresholds);
    const successPct = formatPercent(batch.success_count, batch.file_count);
    const failedPct = formatPercent(batch.failed_count, batch.file_count);
    const pendingPct = Math.max(0, 100 - successPct - failedPct);

    return (
        <li className="flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-muted/30">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                    <Layers
                        className="size-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <span
                        className="font-mono text-sm font-semibold tracking-tight"
                        title={batch.batch_id}
                    >
                        {shortUuid(batch.batch_id)}
                    </span>

                    {highVolume ? (
                        <SoftBadge tone="amber" icon={Flame}>
                            High volume
                        </SoftBadge>
                    ) : null}

                    {batch.failed_count > 0 ? (
                        <SoftBadge tone="red" icon={AlertTriangle}>
                            {batch.failed_count} failed
                        </SoftBadge>
                    ) : null}
                </div>

                <div className="shrink-0 text-sm font-semibold tabular-nums">
                    {formatBytes(batch.total_input_bytes)}
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                {batch.last_at ? (
                    <Time value={batch.last_at} variant="date" />
                ) : null}
                <span aria-hidden="true">·</span>
                <span>
                    {formatNumber(batch.file_count)}{' '}
                    {batch.file_count === 1 ? 'file' : 'files'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                    <CheckCircle2
                        className="size-3 text-emerald-500"
                        aria-hidden="true"
                    />
                    {batch.success_count}
                </span>
                <span
                    className={cn(
                        'inline-flex items-center gap-1',
                        batch.failed_count > 0
                            ? 'text-red-500 dark:text-red-400'
                            : 'text-muted-foreground',
                    )}
                >
                    <XCircle className="size-3" aria-hidden="true" />
                    {batch.failed_count}
                </span>
                {batch.pending_count > 0 ? (
                    <span className="inline-flex items-center gap-1 text-amber-500 dark:text-amber-400">
                        <Clock className="size-3" aria-hidden="true" />
                        {batch.pending_count}
                    </span>
                ) : null}
            </div>

            <div
                className="flex h-1.5 w-full overflow-hidden rounded-full bg-muted"
                role="img"
                aria-label={`${batch.success_count} succeeded, ${batch.failed_count} failed${
                    batch.pending_count > 0
                        ? `, ${batch.pending_count} pending`
                        : ''
                }`}
            >
                <div
                    className="h-full bg-emerald-500 transition-[width] duration-500"
                    style={{ width: `${successPct}%` }}
                />
                <div
                    className="h-full bg-red-500 transition-[width] duration-500"
                    style={{ width: `${failedPct}%` }}
                />
                <div
                    className="h-full bg-amber-400 transition-[width] duration-500"
                    style={{ width: `${pendingPct}%` }}
                />
            </div>
        </li>
    );
}

function BatchActivityCard({
    batches,
    sort,
    totalBatches,
    thresholds,
    onSortChange,
}: {
    batches: BatchRow[];
    sort: BatchSort;
    totalBatches: number;
    thresholds: AbuseLimitsThresholds;
    onSortChange: (sort: BatchSort) => void;
}) {
    return (
        <Card className="gap-0 overflow-hidden py-0 xl:col-span-3">
            <AdminCardHeader
                icon={Layers}
                title="Batch activity"
                description={
                    <>
                        {sort === 'recent'
                            ? 'The latest batches, grouped by batch ID.'
                            : 'Batches ranked by total input size.'}{' '}
                        Batches with{' '}
                        {formatNumber(thresholds.high_volume_batch_files)}+
                        files or{' '}
                        {formatBytes(thresholds.high_volume_batch_bytes)}+ total
                        input are flagged as high volume.
                    </>
                }
                action={
                    <ToggleGroup
                        type="single"
                        variant="outline"
                        size="sm"
                        value={sort}
                        onValueChange={(value) => {
                            if (value === 'recent' || value === 'largest') {
                                onSortChange(value);
                            }
                        }}
                        aria-label="Batch ordering"
                    >
                        <ToggleGroupItem value="recent" className="gap-1.5">
                            <History className="size-3.5" aria-hidden="true" />
                            Recent
                        </ToggleGroupItem>
                        <ToggleGroupItem value="largest" className="gap-1.5">
                            <ArrowDownWideNarrow
                                className="size-3.5"
                                aria-hidden="true"
                            />
                            Largest
                        </ToggleGroupItem>
                    </ToggleGroup>
                }
            />

            {batches.length > 0 ? (
                <ul className="divide-y divide-border">
                    {batches.map((batch) => (
                        <BatchRowItem
                            key={batch.batch_id}
                            batch={batch}
                            thresholds={thresholds}
                        />
                    ))}
                </ul>
            ) : (
                <EmptyState
                    icon={Layers}
                    title="No batches yet"
                    description="Conversion batches will appear here once users start converting images."
                />
            )}

            {batches.length > 0 ? (
                <div className="border-t bg-muted/30 px-5 py-2.5 text-[11px] text-muted-foreground">
                    Showing {formatNumber(batches.length)} of{' '}
                    {formatNumber(totalBatches)} batches ·{' '}
                    {sort === 'recent' ? 'newest first' : 'largest input first'}
                </div>
            ) : null}
        </Card>
    );
}

function ActivityRowItem({ event }: { event: ActivityEvent }) {
    const failed = event.status === 'failed';
    const TileIcon: LucideIcon = failed
        ? FileWarning
        : event.is_large
          ? HardDrive
          : Activity;

    return (
        <li className="flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-muted/30">
            <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-2">
                    <span
                        className={cn(
                            'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border',
                            SOFT_BADGE_CLASSES[
                                failed
                                    ? 'red'
                                    : event.is_large
                                      ? 'amber'
                                      : 'neutral'
                            ],
                        )}
                    >
                        <TileIcon className="size-4" aria-hidden="true" />
                    </span>

                    <div className="min-w-0 flex-1">
                        <p
                            className="truncate text-sm font-medium"
                            title={event.original_name}
                        >
                            {event.original_name}
                        </p>

                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1 font-medium text-foreground/75 tabular-nums">
                                <HardDrive
                                    className="size-3"
                                    aria-hidden="true"
                                />
                                {formatBytes(event.original_size)}
                            </span>
                            <span
                                aria-hidden="true"
                                className="text-muted-foreground/40"
                            >
                                •
                            </span>
                            <FormatTag>{event.target_format}</FormatTag>
                            <span
                                aria-hidden="true"
                                className="text-muted-foreground/40"
                            >
                                •
                            </span>
                            {event.created_at ? (
                                <Time value={event.created_at} variant="date" />
                            ) : null}
                            {event.is_large ? (
                                <>
                                    <span
                                        aria-hidden="true"
                                        className="text-muted-foreground/40"
                                    >
                                        •
                                    </span>
                                    <SoftBadge
                                        tone="amber"
                                        icon={Flame}
                                        className="px-1.5 py-px text-[10px]"
                                    >
                                        Large
                                    </SoftBadge>
                                </>
                            ) : null}
                        </div>

                        {event.error_message ? (
                            <p className="mt-1.5 flex items-start gap-1.5 text-xs leading-relaxed text-red-500 dark:text-red-400">
                                <AlertCircle
                                    className="mt-0.5 size-3.5 shrink-0"
                                    aria-hidden="true"
                                />
                                <span
                                    className="line-clamp-2"
                                    title={event.error_message}
                                >
                                    {event.error_message}
                                </span>
                            </p>
                        ) : null}
                    </div>
                </div>

                <div className="shrink-0">
                    <StatusBadge status={event.status} />
                </div>
            </div>
        </li>
    );
}

function LargeFileActivityCard({
    events,
    thresholds,
}: {
    events: ActivityEvent[];
    thresholds: AbuseLimitsThresholds;
}) {
    return (
        <Card className="gap-0 overflow-hidden py-0 xl:col-span-2">
            <AdminCardHeader
                icon={FileWarning}
                title="Large files & errors"
                description={`Failed conversions and source files at or above ${formatBytes(thresholds.large_file_bytes)}.`}
            />

            {events.length > 0 ? (
                <ul className="divide-y divide-border">
                    {events.map((event) => (
                        <ActivityRowItem key={event.id} event={event} />
                    ))}
                </ul>
            ) : (
                <EmptyState
                    icon={ShieldCheck}
                    title="No large or failed files"
                    description={`Failures and files of ${formatBytes(
                        thresholds.large_file_bytes,
                    )} or larger will be listed here.`}
                />
            )}

            {events.length > 0 ? (
                <div className="border-t bg-muted/30 px-5 py-2.5 text-[11px] text-muted-foreground">
                    Latest {formatNumber(events.length)} flagged records
                </div>
            ) : null}
        </Card>
    );
}

export default function AdminAbuseLimits({
    stats,
    batches,
    events,
    batchSort,
    thresholds,
}: AbuseLimitsPageProps) {
    const handleSortChange = (sort: BatchSort) => {
        if (sort === batchSort) {
            return;
        }

        router.get(
            abuseLimits.url(),
            { sort },
            {
                preserveScroll: true,
                preserveState: true,
                replace: true,
            },
        );
    };

    return (
        <>
            <Head title="Abuse & Limits" />

            <AdminPage>
                <AdminPageHeader
                    title="Abuse & Limits"
                    description="Anomaly signals from the conversion log — hourly volume, failures, oversized files and high-volume batches that can indicate scraping or abuse."
                    updatedAt={stats.generated_at}
                    actions={
                        <RefreshButton
                            only={[
                                'stats',
                                'batches',
                                'events',
                                'batchSort',
                                'thresholds',
                            ]}
                        />
                    }
                />

                <section
                    aria-label="Anomaly summary"
                    className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4"
                >
                    <StatCard
                        label="Conversions · last hour"
                        value={formatNumber(stats.conversions_last_hour)}
                        icon={Activity}
                        tone="sky"
                        hint={
                            <div className="space-y-1">
                                <Trend
                                    current={stats.conversions_last_hour}
                                    previous={stats.conversions_previous_hour}
                                />
                                <span>
                                    {formatNumber(stats.total_conversions)}{' '}
                                    conversions across{' '}
                                    {formatNumber(stats.total_batches)} batches
                                    all-time
                                </span>
                            </div>
                        }
                    />

                    <StatCard
                        label="Failed · last hour"
                        value={formatNumber(stats.failed_last_hour)}
                        icon={AlertTriangle}
                        tone="red"
                        hint={
                            <div className="space-y-1">
                                {stats.failed_last_hour > 0 ? (
                                    <span className="inline-flex items-center gap-1.5 font-medium text-red-600 dark:text-red-400">
                                        <AlertCircle
                                            className="size-3.5"
                                            aria-hidden="true"
                                        />
                                        Failures detected — review the list
                                        below
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                                        <CheckCircle2
                                            className="size-3.5"
                                            aria-hidden="true"
                                        />
                                        No failures in the last hour
                                    </span>
                                )}
                                <Trend
                                    current={stats.failed_last_hour}
                                    previous={stats.failed_previous_hour}
                                    danger
                                />
                            </div>
                        }
                    />

                    <StatCard
                        label="Input volume · 24h"
                        value={formatBytes(stats.volume_24h_bytes)}
                        icon={HardDrive}
                        tone="violet"
                        hint={
                            <div className="space-y-1">
                                <span>
                                    <span className="font-medium text-foreground/80 tabular-nums">
                                        {formatBytes(
                                            stats.volume_last_hour_bytes,
                                        )}
                                    </span>{' '}
                                    processed in the last hour
                                </span>
                                <span>Sum of original upload sizes</span>
                            </div>
                        }
                    />

                    <StatCard
                        label="Largest single file"
                        value={formatBytes(stats.largest_file_bytes)}
                        icon={File}
                        tone="emerald"
                        hint={
                            <div className="space-y-1">
                                {stats.largest_file_name ? (
                                    <span className="flex items-center gap-1.5">
                                        <File
                                            className="size-3.5 shrink-0"
                                            aria-hidden="true"
                                        />
                                        <span
                                            className="truncate"
                                            title={stats.largest_file_name}
                                        >
                                            {stats.largest_file_name}
                                        </span>
                                    </span>
                                ) : (
                                    <span>No files recorded yet</span>
                                )}
                                {stats.largest_batch_bytes ? (
                                    <span>
                                        Largest batch{' '}
                                        <span className="font-medium text-foreground/80 tabular-nums">
                                            {formatBytes(
                                                stats.largest_batch_bytes,
                                            )}
                                        </span>{' '}
                                        ·{' '}
                                        {formatNumber(
                                            stats.largest_batch_files ?? 0,
                                        )}{' '}
                                        files
                                    </span>
                                ) : null}
                            </div>
                        }
                    />
                </section>

                <section
                    aria-label="High-volume batches and flagged files"
                    className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-5"
                >
                    <BatchActivityCard
                        batches={batches}
                        sort={batchSort}
                        totalBatches={stats.total_batches}
                        thresholds={thresholds}
                        onSortChange={handleSortChange}
                    />

                    <LargeFileActivityCard
                        events={events}
                        thresholds={thresholds}
                    />
                </section>
            </AdminPage>
        </>
    );
}

AdminAbuseLimits.layout = {
    breadcrumbs: [
        {
            title: 'Abuse & Limits',
            href: abuseLimits(),
        },
    ],
};

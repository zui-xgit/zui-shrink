import { Head } from '@inertiajs/react';
import { CircleAlert, Clock3, LoaderCircle } from 'lucide-react';
import { AdminPage } from '@/components/admin/admin-page';
import {
    HealthBadge,
    deriveHealthState,
    oldestQueuedAgeInMinutes,
} from '@/components/admin/pipeline-status';
import { AdminPageHeader } from '@/components/admin/page-header';
import { RecentFailures } from '@/components/admin/recent-failures';
import { RefreshButton } from '@/components/admin/refresh-button';
import { StatCard } from '@/components/admin/stat-card';
import { StatusDistributionCard } from '@/components/admin/status-distribution-card';
import type { HealthPageProps } from '@/components/admin/types';
import { health } from '@/routes/admin';

export default function AdminHealth({ report }: HealthPageProps) {
    const { counts } = report;
    const healthState = deriveHealthState(report);
    const oldestQueuedMinutes = oldestQueuedAgeInMinutes(report);

    const pendingHint =
        counts.pending === 0
            ? 'No jobs waiting in the queue.'
            : oldestQueuedMinutes !== null
              ? `Oldest waiting for ${oldestQueuedMinutes} minutes.`
              : `${counts.pending} conversion${counts.pending === 1 ? '' : 's'} waiting in the queue.`;

    const processingHint =
        counts.processing > 0
            ? 'Conversions currently being processed.'
            : 'No conversions are running right now.';

    const failedHint =
        counts.failed === 0
            ? 'No failed conversions on record.'
            : report.failed_last_24h > 0
              ? `${report.failed_last_24h} in the last 24 hours.`
              : 'None in the last 24 hours.';

    return (
        <>
            <Head title="Health" />

            <AdminPage>
                <AdminPageHeader
                    title="Health"
                    description="Conversion queue status and recent pipeline failures."
                    updatedAt={report.generated_at}
                    actions={<RefreshButton />}
                />

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <StatCard
                        label="Pending"
                        value={counts.pending}
                        hint={pendingHint}
                        icon={Clock3}
                        tone="amber"
                    />
                    <StatCard
                        label="Processing"
                        value={counts.processing}
                        hint={processingHint}
                        icon={LoaderCircle}
                        tone="sky"
                    />
                    <StatCard
                        label="Failed"
                        value={counts.failed}
                        hint={failedHint}
                        icon={CircleAlert}
                        tone="red"
                    />
                </div>

                <StatusDistributionCard
                    counts={counts}
                    total={counts.total}
                    description="Share of all recorded conversions by state."
                    badge={
                        <HealthBadge
                            level={healthState.level}
                            label={healthState.label}
                        />
                    }
                />

                <RecentFailures
                    failures={report.recent_failures}
                    totalFailed={counts.failed}
                />
            </AdminPage>
        </>
    );
}

AdminHealth.layout = {
    breadcrumbs: [
        {
            title: 'Health',
            href: health(),
        },
    ],
};

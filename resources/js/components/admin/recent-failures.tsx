import { CircleAlert, SearchX } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatBytes, formatDateTime, formatFullDateTime } from '@/lib/format';
import { Card } from '@/components/ui/card';
import { AdminCardHeader } from './card-section';
import { EmptyState } from './empty-state';
import { FormatTag } from './format-tag';
import type { HealthFailure } from './types';

function FailureRowItem({ failure }: { failure: HealthFailure }) {
    return (
        <TableRow>
            <TableCell className="whitespace-nowrap">
                {failure.created_at ? (
                    <p
                        className="text-sm font-medium tabular-nums"
                        title={formatFullDateTime(failure.created_at)}
                    >
                        {formatDateTime(failure.created_at)}
                    </p>
                ) : (
                    '—'
                )}
            </TableCell>
            <TableCell className="max-w-[16rem]">
                <span
                    className="block truncate font-medium"
                    title={failure.original_name}
                >
                    {failure.original_name}
                </span>
            </TableCell>
            <TableCell>
                <FormatTag className="uppercase">
                    {failure.target_format}
                </FormatTag>
            </TableCell>
            <TableCell className="text-right tabular-nums">
                {formatBytes(failure.original_size)}
            </TableCell>
            <TableCell>
                <p className="flex items-start gap-1.5 text-xs leading-relaxed text-red-600 dark:text-red-400">
                    <CircleAlert
                        aria-hidden="true"
                        className="mt-0.5 size-3.5 shrink-0"
                    />
                    <span
                        className="line-clamp-2 break-words"
                        title={failure.error_message ?? undefined}
                    >
                        {failure.error_message ??
                            'No error message was recorded for this failure.'}
                    </span>
                </p>
            </TableCell>
        </TableRow>
    );
}

interface RecentFailuresProps {
    failures: HealthFailure[];
    totalFailed: number;
}

export function RecentFailures({ failures, totalFailed }: RecentFailuresProps) {
    const hasFailures = failures.length > 0;

    return (
        <Card className="gap-0 overflow-hidden py-0">
            <AdminCardHeader
                title={
                    <span className="flex items-center gap-2">
                        Recent failures
                        {totalFailed > 0 ? (
                            <Badge variant="destructive">
                                {totalFailed} total
                            </Badge>
                        ) : null}
                    </span>
                }
                description={
                    hasFailures
                        ? `The latest ${failures.length} of ${totalFailed} failed conversion${totalFailed === 1 ? '' : 's'}.`
                        : 'Failures from the conversion pipeline will be listed here.'
                }
            />
            <Table>
                <TableHeader>
                    <TableRow className="hover:bg-transparent">
                        <TableHead className="pl-5">Date</TableHead>
                        <TableHead>Original file</TableHead>
                        <TableHead>Target</TableHead>
                        <TableHead className="text-right">Size</TableHead>
                        <TableHead className="pr-5">Error</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {hasFailures ? (
                        failures.map((failure) => (
                            <FailureRowItem
                                key={failure.id}
                                failure={failure}
                            />
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={5} className="p-0">
                                <EmptyState
                                    icon={SearchX}
                                    title="No failed conversions"
                                    description="Failed conversions will appear here with the timestamp, file details, target format, and error message."
                                />
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </Card>
    );
}

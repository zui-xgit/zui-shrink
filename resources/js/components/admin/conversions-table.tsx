import { CircleAlert, SearchX } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    formatBytes,
    formatDateTime,
    formatDurationSeconds,
    formatFullDateTime,
} from '@/lib/format';
import { cn } from '@/lib/utils';
import { EmptyState } from './empty-state';
import { FormatTag } from './format-tag';
import { StatusBadge } from './status-badge';
import type { ConversionRow } from './types';

function outputDelta(original: number, output: number): string | null {
    if (original <= 0) {
        return null;
    }

    const delta = ((output - original) / original) * 100;

    if (Math.abs(delta) < 1) {
        return null;
    }

    const sign = delta > 0 ? '+' : '-';

    return `${sign}${Math.abs(Math.round(delta))}%`;
}

function ConversionRowItem({ row }: { row: ConversionRow }) {
    const failed = row.status === 'failed';
    const outputMissing = row.output_size === null;
    const delta =
        !outputMissing && row.original_size > 0
            ? outputDelta(row.original_size, row.output_size as number)
            : null;

    return (
        <TableRow>
            <TableCell className="whitespace-nowrap">
                {row.created_at ? (
                    <p
                        className="text-sm font-medium tabular-nums"
                        title={formatFullDateTime(row.created_at)}
                    >
                        {formatDateTime(row.created_at)}
                    </p>
                ) : (
                    <span className="text-muted-foreground">—</span>
                )}
            </TableCell>
            <TableCell className="max-w-[16rem]">
                <span
                    className="block truncate font-medium"
                    title={row.original_name}
                >
                    {row.original_name}
                </span>
            </TableCell>
            <TableCell>
                <FormatTag>{row.mime_type ?? '—'}</FormatTag>
            </TableCell>
            <TableCell>
                <FormatTag>{row.target_format}</FormatTag>
            </TableCell>
            <TableCell className="text-right tabular-nums">
                {formatBytes(row.original_size)}
            </TableCell>
            <TableCell className="text-right">
                {outputMissing ? (
                    <span className="text-muted-foreground">—</span>
                ) : (
                    <div className="flex flex-col items-end">
                        <span className="tabular-nums">
                            {formatBytes(row.output_size as number)}
                        </span>
                        {delta ? (
                            <span
                                className={cn(
                                    'text-[11px] tabular-nums',
                                    delta.startsWith('-')
                                        ? 'text-emerald-600 dark:text-emerald-400'
                                        : 'text-muted-foreground',
                                )}
                            >
                                {delta}
                            </span>
                        ) : null}
                    </div>
                )}
            </TableCell>
            <TableCell className="whitespace-nowrap tabular-nums">
                {formatDurationSeconds(row.duration_seconds)}
            </TableCell>
            <TableCell>
                <StatusBadge status={row.status} />
            </TableCell>
            <TableCell>
                {failed && row.error_message ? (
                    <p className="flex items-start gap-1.5 text-xs leading-relaxed text-red-600 dark:text-red-400">
                        <CircleAlert
                            aria-hidden="true"
                            className="mt-0.5 size-3.5 shrink-0"
                        />
                        <span
                            className="line-clamp-2 break-words"
                            title={row.error_message}
                        >
                            {row.error_message}
                        </span>
                    </p>
                ) : (
                    <span className="text-muted-foreground">—</span>
                )}
            </TableCell>
        </TableRow>
    );
}

function TableEmptyState({ description }: { description: string }) {
    return (
        <TableRow>
            <TableCell colSpan={9} className="p-0">
                <EmptyState
                    icon={SearchX}
                    title="No conversions found"
                    description={description}
                />
            </TableCell>
        </TableRow>
    );
}

interface ConversionsTableProps {
    rows: ConversionRow[];
    emptyDescription: string;
}

export function ConversionsTable({
    rows,
    emptyDescription,
}: ConversionsTableProps) {
    return (
        <Table>
            <TableHeader>
                <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-5">Date</TableHead>
                    <TableHead>Original name</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead className="text-right">Input</TableHead>
                    <TableHead className="text-right">Output</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="pr-5">Error</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {rows.length > 0 ? (
                    rows.map((row) => (
                        <ConversionRowItem key={row.id} row={row} />
                    ))
                ) : (
                    <TableEmptyState description={emptyDescription} />
                )}
            </TableBody>
        </Table>
    );
}

import { Download, RotateCcw, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { ConversionFilterStatus } from './types';

interface ConversionsFiltersProps {
    search: string;
    status: ConversionFilterStatus;
    hasActiveFilters: boolean;
    exportHref: string;
    onSearchChange: (value: string) => void;
    onStatusChange: (status: ConversionFilterStatus) => void;
    onSearchSubmit: (search: string) => void;
    onReset: () => void;
}

export function ConversionsFilters({
    search,
    status,
    hasActiveFilters,
    exportHref,
    onSearchChange,
    onStatusChange,
    onSearchSubmit,
    onReset,
}: ConversionsFiltersProps) {
    return (
        <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        onSearchSubmit(search.trim());
                    }}
                    className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center"
                >
                    <div className="relative w-full sm:max-w-xs">
                        <Search
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                        />
                        <Input
                            value={search}
                            onChange={(event) =>
                                onSearchChange(event.target.value)
                            }
                            placeholder="Search filename or format"
                            aria-label="Search conversions by filename or format"
                            className="pl-9"
                        />
                    </div>
                    <Button
                        type="submit"
                        variant="outline"
                        size="sm"
                        className="gap-1.5"
                    >
                        <Search aria-hidden="true" className="size-3.5" />
                        Search
                    </Button>
                </form>
                <Select
                    value={status || 'all'}
                    onValueChange={(value) => {
                        if (value === 'all') {
                            if (status !== '') {
                                onStatusChange('');
                            }
                            return;
                        }

                        if (value !== status) {
                            onStatusChange(
                                value as Exclude<ConversionFilterStatus, ''>,
                            );
                        }
                    }}
                >
                    <SelectTrigger
                        aria-label="Filter by status"
                        className="w-full sm:w-44"
                    >
                        <SelectValue placeholder="All statuses" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All statuses</SelectItem>
                        <SelectItem value="success">Success</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="failed">Failed</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="flex items-center gap-2">
                {hasActiveFilters ? (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onReset}
                        className="gap-1.5"
                    >
                        <RotateCcw aria-hidden="true" className="size-3.5" />
                        Reset
                    </Button>
                ) : null}
                <Button variant="outline" size="sm" asChild className="gap-1.5">
                    <a href={exportHref}>
                        <Download aria-hidden="true" className="size-3.5" />
                        Export CSV
                    </a>
                </Button>
            </div>
        </div>
    );
}

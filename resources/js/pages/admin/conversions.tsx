import { useEffect, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { ArrowLeftRight } from 'lucide-react';
import { AdminPage } from '@/components/admin/admin-page';
import { AdminCardHeader } from '@/components/admin/card-section';
import { ConversionsFilters } from '@/components/admin/conversions-filters';
import { ConversionsPagination } from '@/components/admin/conversions-pagination';
import { ConversionsTable } from '@/components/admin/conversions-table';
import { AdminPageHeader } from '@/components/admin/page-header';
import { RefreshButton } from '@/components/admin/refresh-button';
import type {
    AdminConversionsPageProps,
    ConversionFilterStatus,
} from '@/components/admin/types';
import { exportCsvUrl } from '@/components/admin/urls';
import { Card } from '@/components/ui/card';
import { conversions } from '@/routes/admin';

const FILTER_NAVIGATION_OPTIONS = {
    preserveScroll: true,
    preserveState: true,
    replace: true,
} as const;

export default function AdminConversions({
    conversions: pagination,
    filters,
}: AdminConversionsPageProps) {
    const [search, setSearch] = useState(filters.search);
    const [status, setStatus] = useState<ConversionFilterStatus>(
        filters.status,
    );

    useEffect(() => {
        setSearch(filters.search);
    }, [filters.search]);

    useEffect(() => {
        setStatus(filters.status);
    }, [filters.status]);

    const hasActiveFilters = status !== '' || search.trim() !== '';
    const exportHref = exportCsvUrl(filters);
    const rows = pagination.data;

    const handleStatusChange = (next: ConversionFilterStatus) => {
        setStatus(next);

        const query: Record<string, string> = {};

        if (next) {
            query.status = next;
        }

        if (filters.search) {
            query.search = filters.search;
        }

        router.get(conversions.url(), query, FILTER_NAVIGATION_OPTIONS);
    };

    const handleSearchSubmit = (submittedSearch: string) => {
        setSearch(submittedSearch);

        const query: Record<string, string> = {};

        if (status) {
            query.status = status;
        }

        if (submittedSearch) {
            query.search = submittedSearch;
        }

        router.get(conversions.url(), query, FILTER_NAVIGATION_OPTIONS);
    };

    const handleReset = () => {
        setStatus('');
        setSearch('');

        router.get(conversions.url(), {}, FILTER_NAVIGATION_OPTIONS);
    };

    const emptyDescription = hasActiveFilters
        ? 'No conversions match the current search or status filter.'
        : 'Conversions will appear here once images are processed.';

    return (
        <>
            <Head title="Conversions" />

            <AdminPage>
                <AdminPageHeader
                    title="Conversions"
                    description="Every image conversion recorded in the image_conversions table, with status, sizes, duration and errors."
                    actions={<RefreshButton />}
                />

                <Card className="zui-row-in gap-0 overflow-hidden py-0">
                    <AdminCardHeader
                        icon={ArrowLeftRight}
                        title="Recent conversions"
                        description={
                            pagination.total === 0
                                ? 'No conversions have been recorded yet.'
                                : `Showing ${pagination.from}–${pagination.to} of ${pagination.total} conversion${pagination.total === 1 ? '' : 's'} on page ${pagination.current_page} of ${pagination.last_page}.`
                        }
                    />
                    <ConversionsFilters
                        search={search}
                        status={status}
                        hasActiveFilters={hasActiveFilters}
                        exportHref={exportHref}
                        onSearchChange={setSearch}
                        onStatusChange={handleStatusChange}
                        onSearchSubmit={handleSearchSubmit}
                        onReset={handleReset}
                    />
                    <ConversionsTable
                        rows={rows}
                        emptyDescription={emptyDescription}
                    />
                    <ConversionsPagination
                        currentPage={pagination.current_page}
                        lastPage={pagination.last_page}
                        total={pagination.total}
                        from={pagination.from}
                        to={pagination.to}
                        filters={filters}
                    />
                </Card>
            </AdminPage>
        </>
    );
}

AdminConversions.layout = {
    breadcrumbs: [
        {
            title: 'Conversions',
            href: conversions(),
        },
    ],
};

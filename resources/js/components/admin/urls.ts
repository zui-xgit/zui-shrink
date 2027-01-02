import { conversions } from '@/routes/admin';
import { exportMethod as exportConversionsCsv } from '@/routes/admin/conversions';
import type { ConversionFilters } from './types';

function buildQuery(
    filters: ConversionFilters,
    page?: number,
): Record<string, string | number> {
    const query: Record<string, string | number> = {};

    if (filters.status) {
        query.status = filters.status;
    }

    if (filters.search) {
        query.search = filters.search;
    }

    if (page !== undefined) {
        query.page = page;
    }

    return query;
}

/**
 * URL for a conversion list route with the given filters and page.
 */
export function conversionsPageUrl(
    filters: ConversionFilters,
    page?: number,
): string {
    return conversions.url({ query: buildQuery(filters, page) });
}

/**
 * URL for the CSV export, carrying the current filters.
 */
export function exportCsvUrl(filters: ConversionFilters): string {
    return exportConversionsCsv.url({ query: buildQuery(filters) });
}

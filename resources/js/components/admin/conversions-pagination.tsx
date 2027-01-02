import type { MouseEvent } from 'react';
import { router } from '@inertiajs/react';
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from '@/components/ui/pagination';
import { conversionsPageUrl } from './urls';
import type { ConversionFilters } from './types';

function getPaginationItems(
    current: number,
    last: number,
): Array<number | 'ellipsis'> {
    if (last <= 7) {
        return Array.from({ length: last }, (_, index) => index + 1);
    }

    const items: Array<number | 'ellipsis'> = [1];

    if (current > 3) {
        items.push('ellipsis');
    }

    for (
        let page = Math.max(2, current - 1);
        page <= Math.min(last - 1, current + 1);
        page++
    ) {
        items.push(page);
    }

    if (current < last - 1) {
        items.push('ellipsis');
    }

    items.push(last);

    return items;
}

function handleLinkClick(
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
): void {
    if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
    ) {
        return;
    }

    event.preventDefault();
    router.visit(href);
}

interface ConversionsPaginationProps {
    currentPage: number;
    lastPage: number;
    total: number;
    from: number | null;
    to: number | null;
    filters: ConversionFilters;
}

export function ConversionsPagination({
    currentPage,
    lastPage,
    total,
    from,
    to,
    filters,
}: ConversionsPaginationProps) {
    const hasPages = lastPage > 1;
    const previousHref =
        currentPage > 1 ? conversionsPageUrl(filters, currentPage - 1) : null;
    const nextHref =
        currentPage < lastPage
            ? conversionsPageUrl(filters, currentPage + 1)
            : null;

    return (
        <div className="border-t bg-muted/30 px-5 py-2.5 text-[11px] text-muted-foreground">
            {total === 0 ? (
                <p>No conversions match the current filters.</p>
            ) : (
                <p>
                    Showing {from}–{to} of {total} conversion
                    {total === 1 ? '' : 's'}.
                </p>
            )}
            {hasPages ? (
                <Pagination>
                    <PaginationContent>
                        {getPaginationItems(currentPage, lastPage).map(
                            (item, index) => {
                                if (item === 'ellipsis') {
                                    return (
                                        <PaginationItem
                                            key={`ellipsis-${index}`}
                                        >
                                            <PaginationEllipsis />
                                        </PaginationItem>
                                    );
                                }

                                const href = conversionsPageUrl(filters, item);

                                return (
                                    <PaginationItem key={item}>
                                        <PaginationLink
                                            href={href}
                                            isActive={item === currentPage}
                                            onClick={(event) =>
                                                handleLinkClick(event, href)
                                            }
                                        >
                                            {item}
                                        </PaginationLink>
                                    </PaginationItem>
                                );
                            },
                        )}
                        {previousHref ? (
                            <PaginationItem>
                                <PaginationPrevious
                                    href={previousHref}
                                    onClick={(event) =>
                                        handleLinkClick(event, previousHref)
                                    }
                                />
                            </PaginationItem>
                        ) : null}
                        {nextHref ? (
                            <PaginationItem>
                                <PaginationNext
                                    href={nextHref}
                                    onClick={(event) =>
                                        handleLinkClick(event, nextHref)
                                    }
                                />
                            </PaginationItem>
                        ) : null}
                    </PaginationContent>
                </Pagination>
            ) : null}
            <div className="sr-only">
                Page {currentPage} of {lastPage}
            </div>
        </div>
    );
}

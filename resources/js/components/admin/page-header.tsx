import type { ReactNode } from 'react';
import { Time } from './time';

interface AdminPageHeaderProps {
    title: string;
    description: string;
    updatedAt?: string | null;
    actions?: ReactNode;
}

export function AdminPageHeader({
    title,
    description,
    updatedAt,
    actions,
}: AdminPageHeaderProps) {
    return (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-1.5">
                <h1 className="text-xl font-semibold tracking-tight">
                    {title}
                </h1>
                <p className="max-w-2xl text-sm text-muted-foreground">
                    {description}
                </p>
            </div>
            {updatedAt || actions ? (
                <div className="flex shrink-0 flex-wrap items-center gap-3">
                    {updatedAt ? (
                        <p className="text-xs text-muted-foreground">
                            Updated <Time value={updatedAt} variant="date" />
                        </p>
                    ) : null}
                    {actions}
                </div>
            ) : null}
        </div>
    );
}

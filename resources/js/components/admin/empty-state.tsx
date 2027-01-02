import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description: string;
    action?: ReactNode;
    className?: string;
    iconClassName?: string;
}

export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
    className,
    iconClassName,
}: EmptyStateProps) {
    return (
        <div
            className={cn(
                'flex flex-col items-center justify-center gap-3 px-6 py-14 text-center',
                className,
            )}
        >
            <div
                className={cn(
                    'flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground',
                    iconClassName,
                )}
            >
                <Icon aria-hidden="true" className="size-6" />
            </div>
            <div className="max-w-sm space-y-1">
                <p className="text-sm font-medium">{title}</p>
                <p className="text-sm text-muted-foreground">{description}</p>
            </div>
            {action}
        </div>
    );
}

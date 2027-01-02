import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { STAT_TONE_CLASSES, type StatTone } from './tones';

interface AdminCardHeaderProps {
    title: ReactNode;
    description?: ReactNode;
    icon?: LucideIcon;
    iconVariant?: 'inline' | 'badge';
    iconTone?: StatTone;
    action?: ReactNode;
    className?: string;
}

/**
 * Shared header for admin cards: consistent padding, title size and
 * title/description spacing, with optional icon and right-hand controls.
 */
export function AdminCardHeader({
    title,
    description,
    icon: Icon,
    iconVariant = 'inline',
    iconTone = 'sky',
    action,
    className,
}: AdminCardHeaderProps) {
    return (
        <CardHeader className={cn('gap-0 border-b px-5 py-4', className)}>
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1.5">
                    <CardTitle className="flex items-center gap-2 text-base font-semibold tracking-tight">
                        {Icon && iconVariant === 'badge' ? (
                            <span
                                aria-hidden="true"
                                className={cn(
                                    'flex size-10 shrink-0 items-center justify-center rounded-lg',
                                    STAT_TONE_CLASSES[iconTone],
                                )}
                            >
                                <Icon className="size-5" />
                            </span>
                        ) : null}
                        {Icon && iconVariant === 'inline' ? (
                            <Icon
                                aria-hidden="true"
                                className="size-4 text-muted-foreground"
                            />
                        ) : null}
                        {title}
                    </CardTitle>
                    {description ? (
                        <CardDescription>{description}</CardDescription>
                    ) : null}
                </div>
                {action}
            </div>
        </CardHeader>
    );
}

interface SectionCardProps extends AdminCardHeaderProps {
    children: ReactNode;
    className?: string;
    contentClassName?: string;
}

/**
 * Standard bordered admin card with a shared header and padded content.
 */
export function SectionCard({
    children,
    className,
    contentClassName,
    ...headerProps
}: SectionCardProps) {
    return (
        <Card
            className={cn('zui-row-in gap-0 overflow-hidden py-0', className)}
        >
            <AdminCardHeader {...headerProps} />
            <CardContent className={cn('space-y-5 p-5', contentClassName)}>
                {children}
            </CardContent>
        </Card>
    );
}

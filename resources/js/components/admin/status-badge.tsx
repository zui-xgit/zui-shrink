import {
    AlertCircle,
    CheckCircle2,
    Clock,
    LoaderCircle,
    XCircle,
    type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { SOFT_BADGE_CLASSES, type SoftBadgeTone } from './tones';

interface SoftBadgeProps {
    tone?: SoftBadgeTone;
    icon?: LucideIcon;
    children: ReactNode;
    className?: string;
}

export function SoftBadge({
    tone = 'neutral',
    icon: Icon,
    children,
    className,
}: SoftBadgeProps) {
    return (
        <Badge
            variant="outline"
            className={cn('font-medium', SOFT_BADGE_CLASSES[tone], className)}
        >
            {Icon ? <Icon aria-hidden="true" /> : null}
            {children}
        </Badge>
    );
}

const STATUS_META: Record<
    string,
    { label: string; icon: LucideIcon; tone: SoftBadgeTone }
> = {
    success: {
        label: 'Success',
        icon: CheckCircle2,
        tone: 'emerald',
    },
    failed: {
        label: 'Failed',
        icon: XCircle,
        tone: 'red',
    },
    pending: {
        label: 'Pending',
        icon: Clock,
        tone: 'amber',
    },
    processing: {
        label: 'Processing',
        icon: LoaderCircle,
        tone: 'sky',
    },
};

export function StatusBadge({ status }: { status: string }) {
    const meta = STATUS_META[status] ?? {
        label: status
            ? status.charAt(0).toUpperCase() + status.slice(1)
            : 'Unknown',
        icon: AlertCircle,
        tone: 'neutral' as SoftBadgeTone,
    };

    return (
        <SoftBadge tone={meta.tone} icon={meta.icon}>
            {meta.label}
        </SoftBadge>
    );
}

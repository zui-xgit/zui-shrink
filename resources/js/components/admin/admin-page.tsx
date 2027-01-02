import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Shared width, padding and vertical rhythm for every admin page.
 */
export function AdminPage({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 p-4 md:p-6',
                className,
            )}
        >
            {children}
        </div>
    );
}

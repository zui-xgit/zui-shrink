import { useState } from 'react';
import { router } from '@inertiajs/react';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface RefreshButtonProps {
    only?: string[];
}

export function RefreshButton({ only }: RefreshButtonProps) {
    const [refreshing, setRefreshing] = useState(false);

    const handleRefresh = () => {
        if (refreshing) {
            return;
        }

        setRefreshing(true);

        router.reload({
            ...(only ? { only } : {}),
            onFinish: () => setRefreshing(false),
        });
    };

    return (
        <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
            aria-busy={refreshing}
            className="gap-1.5"
        >
            <RefreshCw
                aria-hidden="true"
                className={cn('size-3.5', refreshing && 'animate-spin')}
            />
            Refresh
        </Button>
    );
}

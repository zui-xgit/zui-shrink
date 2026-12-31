import { Head } from '@inertiajs/react';
import { overview } from '@/routes/admin';

export default function AdminOverview() {
    return (
        <>
            <Head title="Overview" />
            <div className="flex h-full flex-1 flex-col gap-2 p-6">
                <h1 className="text-xl font-semibold tracking-tight">Overview</h1>
                <p className="text-sm text-muted-foreground">
                    Content for this section will be added later.
                </p>
            </div>
        </>
    );
}

AdminOverview.layout = {
    breadcrumbs: [
        {
            title: 'Overview',
            href: overview(),
        },
    ],
};

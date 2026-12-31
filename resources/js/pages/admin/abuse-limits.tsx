import { Head } from '@inertiajs/react';
import { abuseLimits } from '@/routes/admin';

export default function AdminAbuseLimits() {
    return (
        <>
            <Head title="Abuse & Limits" />
            <div className="flex h-full flex-1 flex-col gap-2 p-6">
                <h1 className="text-xl font-semibold tracking-tight">
                    Abuse &amp; Limits
                </h1>
                <p className="text-sm text-muted-foreground">
                    Content for this section will be added later.
                </p>
            </div>
        </>
    );
}

AdminAbuseLimits.layout = {
    breadcrumbs: [
        {
            title: 'Abuse & Limits',
            href: abuseLimits(),
        },
    ],
};

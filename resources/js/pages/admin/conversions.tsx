import { Head } from '@inertiajs/react';
import { conversions } from '@/routes/admin';

export default function AdminConversions() {
    return (
        <>
            <Head title="Conversions" />
            <div className="flex h-full flex-1 flex-col gap-2 p-6">
                <h1 className="text-xl font-semibold tracking-tight">
                    Conversions
                </h1>
                <p className="text-sm text-muted-foreground">
                    Content for this section will be added later.
                </p>
            </div>
        </>
    );
}

AdminConversions.layout = {
    breadcrumbs: [
        {
            title: 'Conversions',
            href: conversions(),
        },
    ],
};

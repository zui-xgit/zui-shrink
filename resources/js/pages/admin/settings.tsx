import { Head } from '@inertiajs/react';
import { settings } from '@/routes/admin';

export default function AdminSettings() {
    return (
        <>
            <Head title="Settings" />
            <div className="flex h-full flex-1 flex-col gap-2 p-6">
                <h1 className="text-xl font-semibold tracking-tight">
                    Settings
                </h1>
                <p className="text-sm text-muted-foreground">
                    Content for this section will be added later.
                </p>
            </div>
        </>
    );
}

AdminSettings.layout = {
    breadcrumbs: [
        {
            title: 'Settings',
            href: settings(),
        },
    ],
};

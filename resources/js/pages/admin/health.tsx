import { Head } from '@inertiajs/react';
import { health } from '@/routes/admin';

export default function AdminHealth() {
    return (
        <>
            <Head title="Health" />
            <div className="flex h-full flex-1 flex-col gap-2 p-6">
                <h1 className="text-xl font-semibold tracking-tight">Health</h1>
                <p className="text-sm text-muted-foreground">
                    Content for this section will be added later.
                </p>
            </div>
        </>
    );
}

AdminHealth.layout = {
    breadcrumbs: [
        {
            title: 'Health',
            href: health(),
        },
    ],
};

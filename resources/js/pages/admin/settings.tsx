import { Head } from '@inertiajs/react';
import {
    Clock,
    Gauge,
    Images,
    Info,
    RotateCcw,
    Save,
    ShieldCheck,
    Trash2,
    type LucideIcon,
} from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import { toast } from 'sonner';
import { AdminPage } from '@/components/admin/admin-page';
import { SectionCard } from '@/components/admin/card-section';
import { AdminPageHeader } from '@/components/admin/page-header';
import {
    AdornedInput,
    Code,
    Field,
    ReadOnlyField,
    SourceLine,
    ToggleRow,
} from '@/components/admin/settings-fields';
import { SoftBadge } from '@/components/admin/status-badge';
import type { SoftBadgeTone } from '@/components/admin/tones';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { settings } from '@/routes/admin';

/* ------------------------------------------------------------------ */
/* Defaults                                                           */
/*                                                                     */
/* The upload/conversion values mirror the limits currently enforced  */
/* in code:                                                         */
/*  - app/Http/Requests/ConvertImagesRequest.php (max:10, max:30720) */
/*  - resources/js/lib/converter.ts (MAX_FILES, MAX_FILE_BYTES)      */
/* Retention and rate limiting are not implemented yet, so their     */
/* values are sensible proposed defaults for the upcoming settings  */
/* store.                                                           */
/* ------------------------------------------------------------------ */

const TARGET_FORMATS = ['WebP', 'JPG', 'PNG', 'AVIF', 'GIF', 'BMP'] as const;

type TargetFormat = (typeof TARGET_FORMATS)[number];

const FORMAT_EXTENSIONS: Record<TargetFormat, string> = {
    WebP: 'webp',
    JPG: 'jpg',
    PNG: 'png',
    AVIF: 'avif',
    GIF: 'gif',
    BMP: 'bmp',
};

const CODE_LIMITS = {
    maxFiles: 10,
    maxFileSizeMb: 30,
    qualityMin: 1,
    qualityMax: 100,
    qualityDefault: 80,
    acceptedSourceFormats: ['JPG', 'PNG', 'WebP', 'GIF', 'AVIF', 'BMP'],
} as const;

const RETENTION_OPTIONS = [
    { value: '1', label: '1 hour' },
    { value: '6', label: '6 hours' },
    { value: '12', label: '12 hours' },
    { value: '24', label: '24 hours' },
    { value: '72', label: '3 days' },
    { value: '168', label: '7 days' },
    { value: '720', label: '30 days' },
] as const;

const DEFAULT_SETTINGS = {
    cleanupEnabled: true,
    retentionHours: '24',
    retentionNotes:
        'Retain converted files for 24 hours after conversion, then delete them permanently. Original uploads are processed per request and are not stored.',
    rateLimitEnabled: true,
    requestsPerMinute: '60',
} as const;

function formatRetention(hoursValue: string): string {
    const hours = Number(hoursValue);

    if (!Number.isFinite(hours) || hours <= 0) {
        return 'the selected retention period';
    }

    if (hours < 24) {
        return `${hours} hour${hours === 1 ? '' : 's'}`;
    }

    const days = hours / 24;

    if (Number.isInteger(days)) {
        return `${hours} hours (${days} day${days === 1 ? '' : 's'})`;
    }

    return `${hours} hours`;
}

const STATUS_BADGE_META: Record<
    string,
    { tone: SoftBadgeTone; icon: LucideIcon }
> = {
    'Enforced in code': { tone: 'emerald', icon: ShieldCheck },
    'Cleanup not scheduled': { tone: 'amber', icon: Clock },
    'Not enforced yet': { tone: 'amber', icon: Gauge },
};

function SettingsStatusBadge({ label }: { label: string }) {
    const meta = STATUS_BADGE_META[label] ?? {
        tone: 'neutral' as SoftBadgeTone,
        icon: Info,
    };

    return (
        <SoftBadge tone={meta.tone} icon={meta.icon}>
            {label}
        </SoftBadge>
    );
}

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */

export default function AdminSettings() {
    const [cleanupEnabled, setCleanupEnabled] = useState<boolean>(
        DEFAULT_SETTINGS.cleanupEnabled,
    );
    const [retentionHours, setRetentionHours] = useState<string>(
        DEFAULT_SETTINGS.retentionHours,
    );
    const [retentionNotes, setRetentionNotes] = useState<string>(
        DEFAULT_SETTINGS.retentionNotes,
    );
    const [rateLimitEnabled, setRateLimitEnabled] = useState<boolean>(
        DEFAULT_SETTINGS.rateLimitEnabled,
    );
    const [requestsPerMinute, setRequestsPerMinute] = useState<string>(
        DEFAULT_SETTINGS.requestsPerMinute,
    );

    const retentionPhrase = formatRetention(retentionHours);

    const isDirty =
        cleanupEnabled !== DEFAULT_SETTINGS.cleanupEnabled ||
        retentionHours !== DEFAULT_SETTINGS.retentionHours ||
        retentionNotes !== DEFAULT_SETTINGS.retentionNotes ||
        rateLimitEnabled !== DEFAULT_SETTINGS.rateLimitEnabled ||
        requestsPerMinute !== DEFAULT_SETTINGS.requestsPerMinute;

    const handleRequestsChange = (event: ChangeEvent<HTMLInputElement>) => {
        setRequestsPerMinute(event.target.value.replace(/\D/g, '').slice(0, 3));
    };

    const normalizeRequests = () => {
        setRequestsPerMinute((current) => {
            const parsed = Number(current);

            if (current === '' || Number.isNaN(parsed) || parsed < 1) {
                return DEFAULT_SETTINGS.requestsPerMinute;
            }

            return String(Math.min(parsed, 1000));
        });
    };

    const handleReset = () => {
        setCleanupEnabled(DEFAULT_SETTINGS.cleanupEnabled);
        setRetentionHours(DEFAULT_SETTINGS.retentionHours);
        setRetentionNotes(DEFAULT_SETTINGS.retentionNotes);
        setRateLimitEnabled(DEFAULT_SETTINGS.rateLimitEnabled);
        setRequestsPerMinute(DEFAULT_SETTINGS.requestsPerMinute);
    };

    const handleSave = () => {
        toast.info('Settings persistence is not connected yet', {
            description:
                'These values are a local preview. Add a settings store and wire it into conversion validation to make them effective.',
        });
    };

    return (
        <>
            <Head title="Settings" />

            <AdminPage>
                <AdminPageHeader
                    title="Settings"
                    description="Manage conversion limits, file retention, and abuse protection. Defaults mirror the values currently enforced in code."
                />

                <Alert className="border-sky-500/25 bg-sky-500/[0.07] text-foreground dark:bg-sky-400/[0.06] [&>svg]:text-sky-600 dark:[&>svg]:text-sky-400">
                    <Info aria-hidden="true" />
                    <AlertTitle>
                        You are viewing the default service configuration
                    </AlertTitle>
                    <AlertDescription>
                        Upload and conversion limits are fixed in code and shown
                        as read-only. Retention and rate-limit controls are a
                        preview of upcoming settings — saving and runtime
                        enforcement are not connected yet.
                    </AlertDescription>
                </Alert>

                <div className="space-y-5">
                    {/* Upload & conversion limits ---------------------- */}
                    <SectionCard
                        icon={Images}
                        iconVariant="badge"
                        iconTone="sky"
                        title="Upload & conversion limits"
                        description="Constraints applied to every image conversion request."
                        action={
                            <SettingsStatusBadge label="Enforced in code" />
                        }
                    >
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <ReadOnlyField
                                id="max-files"
                                label="Max files per request"
                                value={CODE_LIMITS.maxFiles}
                                suffix="files"
                                hint="Images accepted in a single batch upload."
                            />
                            <ReadOnlyField
                                id="max-file-size"
                                label="Max file size"
                                value={CODE_LIMITS.maxFileSizeMb}
                                suffix="MB"
                                hint="Per image; larger files are rejected."
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <ReadOnlyField
                                id="quality-min"
                                label="Minimum quality"
                                value={CODE_LIMITS.qualityMin}
                                hint="Lowest accepted quality value."
                            />
                            <ReadOnlyField
                                id="quality-max"
                                label="Maximum quality"
                                value={CODE_LIMITS.qualityMax}
                                hint="Highest accepted quality value."
                            />
                            <ReadOnlyField
                                id="quality-default"
                                label="Default quality"
                                value={CODE_LIMITS.qualityDefault}
                                suffix="/ 100"
                                hint="Pre-selected in the converter."
                            />
                        </div>

                        <fieldset className="space-y-2">
                            <legend className="text-sm font-medium text-foreground">
                                Allowed target formats
                            </legend>
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                {TARGET_FORMATS.map((format) => (
                                    <label
                                        key={format}
                                        className="flex items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5 text-sm"
                                    >
                                        <Checkbox
                                            checked
                                            disabled
                                            aria-label={`${format} output format allowed`}
                                            className="disabled:opacity-100"
                                        />
                                        <span className="font-medium">
                                            {format}
                                        </span>
                                        <span className="ml-auto font-mono text-[11px] text-muted-foreground">
                                            .{FORMAT_EXTENSIONS[format]}
                                        </span>
                                    </label>
                                ))}
                            </div>
                            <p className="text-xs leading-relaxed text-muted-foreground">
                                Output formats the converter can produce and
                                validate.
                            </p>
                        </fieldset>

                        <div className="space-y-2">
                            <p className="text-sm font-medium text-foreground">
                                Accepted source formats
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                                {CODE_LIMITS.acceptedSourceFormats.map(
                                    (format) => (
                                        <Badge
                                            key={format}
                                            variant="secondary"
                                            className="font-medium"
                                        >
                                            {format}
                                        </Badge>
                                    ),
                                )}
                            </div>
                            <p className="text-xs leading-relaxed text-muted-foreground">
                                Uploads are validated by MIME type before
                                processing.
                            </p>
                        </div>

                        <SourceLine>
                            Enforced by <Code>ConvertImagesRequest</Code> (
                            <Code>max:10</Code> files, <Code>max:30720</Code>{' '}
                            KB, format and quality rules) and mirrored in{' '}
                            <Code>resources/js/lib/converter.ts</Code>.
                        </SourceLine>
                    </SectionCard>

                    {/* Retention & cleanup ----------------------------- */}
                    <SectionCard
                        icon={Trash2}
                        iconVariant="badge"
                        iconTone="amber"
                        title="Retention & cleanup"
                        description="Control how long converted files are kept before automatic removal."
                        action={
                            <SettingsStatusBadge label="Cleanup not scheduled" />
                        }
                    >
                        <ToggleRow
                            id="cleanup-enabled"
                            title="Automatic cleanup"
                            description="Delete converted files on a recurring schedule after their retention window."
                            checked={cleanupEnabled}
                            onCheckedChange={setCleanupEnabled}
                        />

                        <Field
                            label="Delete files after"
                            htmlFor="retention-interval"
                            hint="Age of a converted file before it becomes eligible for deletion."
                            className="sm:max-w-xs"
                        >
                            <Select
                                value={retentionHours}
                                onValueChange={setRetentionHours}
                                disabled={!cleanupEnabled}
                            >
                                <SelectTrigger
                                    id="retention-interval"
                                    className="w-full"
                                >
                                    <SelectValue placeholder="Select interval" />
                                </SelectTrigger>
                                <SelectContent>
                                    {RETENTION_OPTIONS.map((option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <div
                            className={cn(
                                'flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm',
                                cleanupEnabled
                                    ? 'border-border bg-muted/40'
                                    : 'border-dashed border-border bg-transparent',
                            )}
                        >
                            <Clock
                                aria-hidden="true"
                                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                            />
                            <p className="leading-relaxed text-muted-foreground">
                                {cleanupEnabled ? (
                                    <>
                                        Converted files are permanently deleted{' '}
                                        <span className="font-medium text-foreground">
                                            {retentionPhrase}
                                        </span>{' '}
                                        after conversion.
                                    </>
                                ) : (
                                    'Automatic cleanup is off. Converted files remain in private storage until a cleanup process removes them.'
                                )}
                            </p>
                        </div>

                        <Field
                            label="Retention notes"
                            htmlFor="retention-notes"
                            hint="Operator notes describing what is retained and for how long."
                        >
                            <Textarea
                                id="retention-notes"
                                value={retentionNotes}
                                onChange={(event) =>
                                    setRetentionNotes(event.target.value)
                                }
                                rows={4}
                                placeholder="Describe the retention policy…"
                                className="min-h-24 resize-y"
                            />
                        </Field>

                        <SourceLine>
                            Converted files are stored under{' '}
                            <Code>storage/app/private/converted-images/</Code>{' '}
                            and streamed through{' '}
                            <Code>ImageConversionController</Code>. No cleanup
                            command or schedule exists yet (
                            <Code>routes/console.php</Code>).
                        </SourceLine>
                    </SectionCard>

                    {/* Rate limiting ----------------------------------- */}
                    <SectionCard
                        icon={Gauge}
                        iconVariant="badge"
                        iconTone="violet"
                        title="Rate limiting"
                        description="Protect the conversion endpoint from abuse by limiting requests per IP."
                        action={
                            <SettingsStatusBadge label="Not enforced yet" />
                        }
                    >
                        <ToggleRow
                            id="rate-limit-enabled"
                            title="Limit requests per IP"
                            description="Throttle repeated conversion requests originating from the same client address."
                            checked={rateLimitEnabled}
                            onCheckedChange={setRateLimitEnabled}
                        />

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <Field
                                label="Requests per minute"
                                htmlFor="requests-per-minute"
                                hint="Maximum conversions allowed from one IP during each 60-second window."
                            >
                                <AdornedInput
                                    id="requests-per-minute"
                                    type="text"
                                    inputMode="numeric"
                                    value={requestsPerMinute}
                                    onChange={handleRequestsChange}
                                    onBlur={normalizeRequests}
                                    disabled={!rateLimitEnabled}
                                    suffix="req/min"
                                    className="pr-16 tabular-nums"
                                />
                            </Field>

                            <ReadOnlyField
                                id="rate-limit-scope"
                                label="Limit scope"
                                type="text"
                                value="Client IP address"
                                hint="How requests are grouped for the limit."
                            />
                        </div>

                        <SourceLine>
                            <Code>POST /convert</Code> in{' '}
                            <Code>routes/web.php</Code> has no throttle
                            middleware yet. Authentication routes are limited
                            separately (<Code>throttle:6,1</Code> for password
                            updates and 5/min for login).
                        </SourceLine>
                    </SectionCard>
                </div>

                {/* Preview action bar ---------------------------------- */}
                <Card className="zui-row-in gap-0 overflow-hidden py-0">
                    <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                        <div className="flex items-start gap-2.5 text-sm text-muted-foreground">
                            <Info
                                aria-hidden="true"
                                className="mt-0.5 size-4 shrink-0 text-sky-500"
                            />
                            <p className="leading-relaxed">
                                {isDirty
                                    ? 'You have unsaved preview changes. Saving will be available once the settings store is connected.'
                                    : 'Cleanup and rate-limit values are previews and are not persisted yet.'}
                            </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleReset}
                                disabled={!isDirty}
                            >
                                <RotateCcw aria-hidden="true" />
                                Reset
                            </Button>
                            <Button
                                type="button"
                                onClick={handleSave}
                                disabled={!isDirty}
                            >
                                <Save aria-hidden="true" />
                                Save changes
                            </Button>
                        </div>
                    </div>
                </Card>
            </AdminPage>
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

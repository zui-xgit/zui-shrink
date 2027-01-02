import { FileCode2 } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

export function Field({
    label,
    htmlFor,
    hint,
    children,
    className,
}: {
    label: string;
    htmlFor?: string;
    hint?: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn('space-y-2', className)}>
            <Label
                htmlFor={htmlFor}
                className="text-sm font-medium text-foreground"
            >
                {label}
            </Label>
            {children}
            {hint ? (
                <p className="text-xs leading-relaxed text-muted-foreground">
                    {hint}
                </p>
            ) : null}
        </div>
    );
}

export function AdornedInput({
    suffix,
    className,
    ...props
}: ComponentProps<typeof Input> & { suffix?: ReactNode }) {
    return (
        <div className="relative">
            <Input
                className={cn(suffix ? 'pr-12' : undefined, className)}
                {...props}
            />
            {suffix ? (
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-muted-foreground"
                >
                    {suffix}
                </span>
            ) : null}
        </div>
    );
}

export function ReadOnlyField({
    id,
    label,
    value,
    suffix,
    hint,
    type = 'number',
}: {
    id: string;
    label: string;
    value: string | number;
    suffix?: string;
    hint?: string;
    type?: string;
}) {
    return (
        <Field label={label} htmlFor={id} hint={hint}>
            <AdornedInput
                id={id}
                type={type}
                value={value}
                suffix={suffix}
                disabled
                className="font-medium tabular-nums disabled:cursor-default disabled:bg-muted/60 disabled:text-foreground disabled:opacity-100"
            />
        </Field>
    );
}

export function ToggleRow({
    id,
    title,
    description,
    checked,
    onCheckedChange,
}: {
    id: string;
    title: string;
    description: string;
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
}) {
    return (
        <div className="flex items-start justify-between gap-4 rounded-lg border border-border bg-card p-4">
            <div className="space-y-1">
                <Label
                    htmlFor={id}
                    className="text-sm leading-5 font-medium text-foreground"
                >
                    {title}
                </Label>
                <p className="text-xs leading-relaxed text-muted-foreground">
                    {description}
                </p>
            </div>
            <Switch
                id={id}
                checked={checked}
                onCheckedChange={onCheckedChange}
                className="mt-0.5"
            />
        </div>
    );
}

export function Code({ children }: { children: ReactNode }) {
    return (
        <code className="rounded bg-background/80 px-1 py-0.5 font-mono text-[10.5px] text-foreground/80 ring-1 ring-border">
            {children}
        </code>
    );
}

export function SourceLine({ children }: { children: ReactNode }) {
    return (
        <div className="flex items-start gap-2 rounded-md bg-muted/60 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
            <FileCode2 aria-hidden="true" className="mt-px size-3.5 shrink-0" />
            <p>{children}</p>
        </div>
    );
}

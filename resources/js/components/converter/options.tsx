import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    OUTPUT_FORMATS,
    type ConversionOptions,
    type OutputFormat,
} from '@/lib/converter';
import { cn } from '@/lib/utils';

interface OptionsProps {
    options: ConversionOptions;
    onChange: (options: ConversionOptions) => void;
    disabled?: boolean;
}

const fieldClassName =
    'flex h-11 w-full items-center rounded-xl border border-zui-border bg-zui-bg px-4 py-2 text-sm leading-5 text-zui-text shadow-none transition-colors hover:border-zui-border-strong focus-visible:border-zui-link focus-visible:ring-2 focus-visible:ring-zui-link/40 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zui-bg dark:hover:bg-zui-bg';

export function ConversionOptionsRow({
    options,
    onChange,
    disabled = false,
}: OptionsProps) {
    return (
        <section
            aria-label="Conversion options"
            className="rounded-2xl border border-zui-border bg-zui-surface p-6 sm:p-8"
        >
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                    <label
                        htmlFor="convert-to"
                        className="block text-sm font-medium text-zui-text"
                    >
                        Convert to
                    </label>
                    <Select
                        value={options.format}
                        onValueChange={(value) =>
                            onChange({
                                ...options,
                                format: value as OutputFormat,
                            })
                        }
                        disabled={disabled}
                    >
                        <SelectTrigger
                            id="convert-to"
                            size="default"
                            className={cn(
                                fieldClassName,
                                'justify-between data-[size=default]:h-11 *:data-[slot=select-value]:text-zui-text data-[placeholder]:text-zui-muted [&_svg]:size-4 [&_svg]:text-zui-muted [&_svg]:opacity-100',
                            )}
                        >
                            <SelectValue placeholder="Select a format" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl border-zui-border bg-zui-surface text-zui-text shadow-lg">
                            {OUTPUT_FORMATS.map((format) => (
                                <SelectItem
                                    key={format}
                                    value={format}
                                    className="rounded-lg text-zui-text focus:bg-zui-surface-hover focus:text-zui-text"
                                >
                                    {format}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <p className="text-xs text-zui-muted">Output format</p>
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="quality"
                        className="block text-sm font-medium text-zui-text"
                    >
                        Quality
                    </label>
                    <Input
                        id="quality"
                        type="number"
                        min={1}
                        max={100}
                        step={1}
                        value={options.quality}
                        disabled={disabled}
                        onChange={(event) =>
                            onChange({ ...options, quality: event.target.value })
                        }
                        className={cn(
                            fieldClassName,
                            'tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
                        )}
                    />
                    <p className="text-xs text-zui-muted">1–100</p>
                </div>
            </div>
        </section>
    );
}

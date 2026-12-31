import { ChevronDown } from 'lucide-react';
import {
    OUTPUT_FORMATS,
    type ConversionOptions,
    type OutputFormat,
} from '@/lib/converter';

interface OptionsProps {
    options: ConversionOptions;
    onChange: (options: ConversionOptions) => void;
    disabled?: boolean;
}

const fieldClass =
    'w-full rounded-xl border border-zui-border bg-zui-bg px-4 py-2.5 text-sm text-zui-text transition-colors hover:border-zui-border-strong focus:border-zui-link focus:outline-none focus-visible:ring-2 focus-visible:ring-zui-link/40 disabled:cursor-not-allowed disabled:opacity-60';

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
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                <div className="space-y-2">
                    <label
                        htmlFor="convert-to"
                        className="block text-sm font-medium text-zui-text"
                    >
                        Convert to
                    </label>
                    <div className="relative">
                        <select
                            id="convert-to"
                            value={options.format}
                            disabled={disabled}
                            onChange={(event) =>
                                onChange({
                                    ...options,
                                    format: event.target.value as OutputFormat,
                                })
                            }
                            className={`${fieldClass} appearance-none pr-10`}
                        >
                            {OUTPUT_FORMATS.map((format) => (
                                <option key={format} value={format}>
                                    {format}
                                </option>
                            ))}
                        </select>
                        <ChevronDown
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-zui-muted"
                        />
                    </div>
                    <p className="text-xs text-zui-muted">Output format</p>
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="quality"
                        className="block text-sm font-medium text-zui-text"
                    >
                        Quality
                    </label>
                    <input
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
                        className={`${fieldClass} tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
                    />
                    <p className="text-xs text-zui-muted">1–100</p>
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="max-width"
                        className="block text-sm font-medium text-zui-text"
                    >
                        Max width
                    </label>
                    <input
                        id="max-width"
                        type="number"
                        min={1}
                        step={1}
                        placeholder="Original width"
                        value={options.maxWidth}
                        disabled={disabled}
                        onChange={(event) =>
                            onChange({ ...options, maxWidth: event.target.value })
                        }
                        className={`${fieldClass} tabular-nums placeholder:text-zui-muted/70 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
                    />
                    <p className="text-xs text-zui-muted">Optional · pixels</p>
                </div>
            </div>
        </section>
    );
}

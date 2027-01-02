import { AlertCircle, Download, Loader2 } from 'lucide-react';
import {
    formatBytes,
    outputFilename,
    type ConversionOptions,
    type ConversionResult,
    type SelectedFile,
} from '@/lib/converter';

interface ResultsProps {
    results: ConversionResult[];
    convertingFiles: SelectedFile[];
    options: ConversionOptions;
    isConverting: boolean;
    onDownload: (result: ConversionResult) => void;
    onDownloadAll: () => void;
    canDownloadAll: boolean;
}

export function ResultsList({
    results,
    convertingFiles,
    options,
    isConverting,
    onDownload,
    onDownloadAll,
    canDownloadAll,
}: ResultsProps) {
    const succeeded = results.filter((result) => result.status === 'success').length;
    const pending = results.filter((result) => result.status === 'pending').length;
    const failed = results.filter((result) => result.status === 'failed').length;

    let summary = '';
    if (isConverting) {
        summary = `Converting ${convertingFiles.length} ${
            convertingFiles.length === 1 ? 'file' : 'files'
        }`;
    } else if (results.length > 0) {
        const parts: string[] = [];
        if (succeeded > 0) {
            parts.push(`${succeeded} converted`);
        }
        if (pending > 0) {
            parts.push(`${pending} saved`);
        }
        if (failed > 0) {
            parts.push(`${failed} failed`);
        }
        summary = parts.join(' · ');
    }

    return (
        <section
            aria-label="Results"
            aria-busy={isConverting}
            className="rounded-2xl border border-zui-border bg-zui-surface p-6 sm:p-8"
        >
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-baseline gap-3">
                    <h2 className="text-sm font-medium text-zui-text">Results</h2>
                    {summary && (
                        <p className="text-xs tabular-nums text-zui-muted">{summary}</p>
                    )}
                </div>

                {canDownloadAll && !isConverting && (
                    <button
                        type="button"
                        onClick={onDownloadAll}
                        className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-zui-border px-3.5 py-2 text-xs font-medium text-zui-link transition-colors hover:border-zui-link/60 hover:bg-zui-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zui-link"
                    >
                        <Download
                            aria-hidden="true"
                            className="h-3.5 w-3.5 stroke-[1.75]"
                        />
                        Download all
                    </button>
                )}
            </div>

            {isConverting ? (
                <ul className="mt-4 divide-y divide-zui-border">
                    {convertingFiles.map((item) => (
                        <li
                            key={item.id}
                            className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                        >
                            <p className="truncate text-sm text-zui-muted">
                                {outputFilename(item.file.name, options.format)}
                            </p>
                            <span className="inline-flex shrink-0 items-center gap-2 text-xs text-zui-muted">
                                <Loader2
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5 animate-spin"
                                />
                                Converting…
                            </span>
                        </li>
                    ))}
                </ul>
            ) : results.length > 0 ? (
                <ul className="mt-4 divide-y divide-zui-border">
                    {results.map((result, index) => (
                        <li
                            key={result.id}
                            style={{ animationDelay: `${index * 45}ms` }}
                            className="zui-row-in flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                        >
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-zui-text">
                                    {result.filename}
                                </p>
                                {result.status === 'success' ? (
                                    <p className="mt-0.5 text-xs tabular-nums text-zui-muted">
                                        {formatBytes(result.size)}
                                    </p>
                                ) : result.status === 'pending' ? (
                                    <p className="mt-0.5 text-xs tabular-nums text-zui-muted">
                                        {formatBytes(result.size)} · Saved, awaiting conversion
                                    </p>
                                ) : (
                                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-zui-error">
                                        <AlertCircle
                                            aria-hidden="true"
                                            className="h-3.5 w-3.5 shrink-0"
                                        />
                                        {result.error}
                                    </p>
                                )}
                            </div>

                            {result.status === 'success' && (
                                <button
                                    type="button"
                                    onClick={() => onDownload(result)}
                                    className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-zui-border px-3.5 py-2 text-xs font-medium text-zui-link transition-colors hover:border-zui-link/60 hover:bg-zui-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zui-link"
                                >
                                    <Download
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5 stroke-[1.75]"
                                    />
                                    Download
                                </button>
                            )}
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-4 text-sm text-zui-muted">
                    Converted files will appear here.
                </p>
            )}
        </section>
    );
}

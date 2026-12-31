import { useEffect, useRef, useState } from 'react';
import { Head } from '@inertiajs/react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { DropArea } from '@/components/converter/drop-area';
import { ConversionOptionsRow } from '@/components/converter/options';
import { ResultsList } from '@/components/converter/results';
import {
    type ConversionOptions,
    type ConversionResult,
    type SelectedFile,
} from '@/lib/converter';

export default function Welcome() {
    const [files, setFiles] = useState<SelectedFile[]>([]);
    const [options, setOptions] = useState<ConversionOptions>({
        format: 'WebP',
        quality: '80',
        maxWidth: '',
    });
    const [results, setResults] = useState<ConversionResult[]>([]);
    const [isConverting, setIsConverting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const filesRef = useRef<SelectedFile[]>([]);

    useEffect(() => {
        filesRef.current = files;
    }, [files]);

    useEffect(
        () => () => {
            filesRef.current.forEach((item) => {
                if (item.previewUrl) {
                    URL.revokeObjectURL(item.previewUrl);
                }
            });
        },
        [],
    );

    const handleFilesAdded = (incoming: File[]) => {
        const accepted: SelectedFile[] = incoming
            .filter((file) => file.type.startsWith('image/'))
            .map((file) => ({
                id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
                file,
                previewUrl: URL.createObjectURL(file),
            }));

        if (accepted.length > 0) {
            setFiles((current) => [...current, ...accepted]);
            setResults([]);
            setError(null);
        }
    };

    const handleRemove = (id: string) => {
        const removed = files.find((item) => item.id === id);
        if (removed?.previewUrl) {
            URL.revokeObjectURL(removed.previewUrl);
        }
        setFiles((current) => current.filter((item) => item.id !== id));
        setResults([]);
        setError(null);
    };

    const handleClear = () => {
        files.forEach((item) => {
            if (item.previewUrl) {
                URL.revokeObjectURL(item.previewUrl);
            }
        });
        setFiles([]);
        setResults([]);
        setError(null);
    };

    const handleConvert = async () => {
        if (files.length === 0 || isConverting) {
            return;
        }

        setError(null);
        setIsConverting(true);
        setResults([]);

        const formData = new FormData();
        files.forEach((item) => formData.append('images[]', item.file));
        formData.append('format', options.format);
        formData.append('quality', options.quality);
        if (options.maxWidth.trim() !== '') {
            formData.append('max_width', options.maxWidth.trim());
        }

        const csrfCookie = document.cookie
            .split('; ')
            .find((row) => row.startsWith('XSRF-TOKEN='));

        try {
            const response = await fetch('/convert', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    ...(csrfCookie
                        ? {
                            'X-CSRF-TOKEN': decodeURIComponent(
                                csrfCookie.slice('XSRF-TOKEN='.length),
                            ),
                        }
                        : {}),
                },
                body: formData,
            });

            const data = (await response.json()) as {
                results?: ConversionResult[];
                errors?: Record<string, string[]>;
                message?: string;
            };

            if (!response.ok) {
                const messages = Object.values(data.errors ?? {}).flat();
                setError(
                    messages.length > 0
                        ? messages.slice(0, 2).join(' ')
                        : (data.message ?? 'Validation failed. Check your images and try again.'),
                );
                return;
            }

            setResults(data.results ?? []);
        } catch {
            setError('Conversion failed. Try again with fewer or smaller images.');
        } finally {
            setIsConverting(false);
        }
    };

    const handleDownload = (_result: ConversionResult) => {
        // PLACEHOLDER: wire this to your backend download endpoint.
    };

    return (
        <>
            <Head>
                <title>Convert images — zui-shrink</title>
            </Head>

            <div className="mx-auto w-full max-w-3xl px-5 pt-12 pb-6 sm:px-8 sm:pt-16">
                <div className="mb-10">
                    <h1 className="text-3xl font-semibold tracking-tight text-balance text-zui-text sm:text-4xl">
                        Convert images.
                    </h1>
                    <p className="mt-3 text-base text-zui-muted">
                        Drop images, pick a format, download.
                    </p>
                </div>

                <div className="space-y-8">
                    <DropArea
                        files={files}
                        onFilesAdded={handleFilesAdded}
                        onRemove={handleRemove}
                        onClear={handleClear}
                    />

                    <ConversionOptionsRow
                        options={options}
                        onChange={setOptions}
                        disabled={isConverting}
                    />

                    <div>
                        <button
                            type="button"
                            onClick={handleConvert}
                            disabled={files.length === 0 || isConverting}
                            aria-busy={isConverting}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zui-blue px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-zui-blue-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zui-link disabled:cursor-not-allowed disabled:bg-zui-blue/45 disabled:text-white/70 sm:w-auto sm:min-w-48"
                        >
                            {isConverting ? (
                                <>
                                    <Loader2
                                        aria-hidden="true"
                                        className="h-4 w-4 animate-spin"
                                    />
                                    Converting…
                                </>
                            ) : (
                                'Convert'
                            )}
                        </button>

                        {error && (
                            <div
                                role="alert"
                                className="mt-4 flex items-start gap-2.5 rounded-xl border border-zui-error-border bg-zui-error-surface px-4 py-3 text-sm text-zui-error"
                            >
                                <AlertCircle
                                    aria-hidden="true"
                                    className="mt-0.5 h-4 w-4 shrink-0"
                                />
                                <p>{error}</p>
                            </div>
                        )}
                    </div>

                    <ResultsList
                        results={results}
                        convertingFiles={files}
                        options={options}
                        isConverting={isConverting}
                        onDownload={handleDownload}
                    />
                </div>
            </div>
        </>
    );
}

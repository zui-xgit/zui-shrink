import { useRef, useState } from 'react';
import { Image as ImageIcon, Upload, X } from 'lucide-react';
import {
    formatBytes,
    MAX_FILES,
    type SelectedFile,
} from '@/lib/converter';

interface DropAreaProps {
    files: SelectedFile[];
    onFilesAdded: (incoming: File[]) => void;
    onRemove: (id: string) => void;
    onClear: () => void;
}

export function DropArea({
    files,
    onFilesAdded,
    onRemove,
    onClear,
}: DropAreaProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const dragDepth = useRef(0);
    const [isDragging, setIsDragging] = useState(false);

    const hasFiles = files.length > 0;

    return (
        <div className="space-y-4">
            <label
                htmlFor="image-files"
                onDragEnter={(event) => {
                    event.preventDefault();
                    dragDepth.current += 1;
                    setIsDragging(true);
                }}
                onDragOver={(event) => {
                    event.preventDefault();
                    event.dataTransfer.dropEffect = 'copy';
                }}
                onDragLeave={(event) => {
                    event.preventDefault();
                    dragDepth.current = Math.max(0, dragDepth.current - 1);
                    if (dragDepth.current === 0) {
                        setIsDragging(false);
                    }
                }}
                onDrop={(event) => {
                    event.preventDefault();
                    dragDepth.current = 0;
                    setIsDragging(false);
                    onFilesAdded(
                        Array.from(event.dataTransfer.files).filter((file) =>
                            file.type.startsWith('image/'),
                        ),
                    );
                }}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-zui-surface text-center transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-zui-link ${
                    isDragging
                        ? 'border-zui-link bg-zui-surface-hover'
                        : 'border-zui-border-strong hover:border-zui-muted/70'
                } ${hasFiles ? 'min-h-28 px-6 py-5' : 'min-h-60 px-6 py-12 sm:min-h-68'}`}
            >
                <input
                    ref={inputRef}
                    id="image-files"
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={(event) => {
                        onFilesAdded(
                            Array.from(event.target.files ?? []).filter((file) =>
                                file.type.startsWith('image/'),
                            ),
                        );
                        event.target.value = '';
                    }}
                />

                <Upload
                    aria-hidden="true"
                    className={`mb-4 stroke-[1.5] ${
                        isDragging ? 'text-zui-link' : 'text-zui-muted'
                    } ${hasFiles ? 'mb-2 h-5 w-5' : 'h-7 w-7'}`}
                />

                {isDragging ? (
                    <p className="text-sm font-medium text-zui-link">
                        Release to add images
                    </p>
                ) : hasFiles ? (
                    <p className="text-sm text-zui-text">
                        Drop more images here or{' '}
                        <span className="text-zui-link">click to choose files</span>
                    </p>
                ) : (
                    <p className="text-base font-medium text-zui-text">
                        Drop images here or{' '}
                        <span className="text-zui-link">click to choose files</span>
                    </p>
                )}

                <p className="mt-2 text-xs text-zui-muted">
                    Up to {MAX_FILES} files · 30MB each
                </p>
            </label>

            {hasFiles && (
                <div>
                    <div className="flex items-center justify-between gap-4 px-1">
                        <p className="text-sm font-medium text-zui-text">
                            {files.length} {files.length === 1 ? 'file' : 'files'} selected
                        </p>
                        <button
                            type="button"
                            onClick={onClear}
                            className="rounded text-xs text-zui-muted transition-colors hover:text-zui-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zui-link"
                        >
                            Clear all
                        </button>
                    </div>

                    <ul className="mt-3 max-h-64 divide-y divide-zui-border overflow-y-auto rounded-xl border border-zui-border bg-zui-surface">
                        {files.map((item) => (
                            <li
                                key={item.id}
                                className="flex items-center gap-3 px-3 py-2.5"
                            >
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zui-border bg-zui-bg">
                                    {item.previewUrl ? (
                                        <img
                                            src={item.previewUrl}
                                            alt=""
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <ImageIcon
                                            aria-hidden="true"
                                            className="h-4 w-4 text-zui-muted"
                                        />
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm text-zui-text">
                                        {item.file.name}
                                    </p>
                                    <p className="text-xs tabular-nums text-zui-muted">
                                        {formatBytes(item.file.size)}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => onRemove(item.id)}
                                    aria-label={`Remove ${item.file.name}`}
                                    className="rounded-lg p-1.5 text-zui-muted transition-colors hover:bg-zui-surface-hover hover:text-zui-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zui-link"
                                >
                                    <X aria-hidden="true" className="h-4 w-4 stroke-[1.75]" />
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

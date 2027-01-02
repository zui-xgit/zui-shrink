export const OUTPUT_FORMATS = ['WebP', 'JPG', 'PNG', 'AVIF', 'GIF', 'BMP'] as const;

export type OutputFormat = (typeof OUTPUT_FORMATS)[number];

export const MAX_FILES = 10;
export const MAX_FILE_BYTES = 30 * 1024 * 1024;

export interface SelectedFile {
    id: string;
    file: File;
    previewUrl: string | null;
}

export interface ConversionOptions {
    format: OutputFormat;
    quality: string;
}

export interface ConversionResult {
    id: string;
    filename: string;
    size: number;
    status: 'success' | 'pending' | 'failed';
    error?: string;
    download_url?: string;
}

const EXTENSIONS: Record<OutputFormat, string> = {
    WebP: 'webp',
    JPG: 'jpg',
    PNG: 'png',
    AVIF: 'avif',
    GIF: 'gif',
    BMP: 'bmp',
};

export function formatBytes(bytes: number): string {
    if (bytes < 1024) {
        return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
        const kb = bytes / 1024;
        return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function outputFilename(name: string, format: OutputFormat): string {
    const base = name.replace(/\.[^.]+$/, '') || 'image';
    return `${base}.${EXTENSIONS[format]}`;
}


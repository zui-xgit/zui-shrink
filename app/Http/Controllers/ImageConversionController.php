<?php

namespace App\Http\Controllers;

use App\Http\Requests\ConvertImagesRequest;
use App\Models\ImageConversion;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Image;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Throwable;
use ZipArchive;

class ImageConversionController extends Controller
{
    /**
     * Convert uploaded images and store the results on the private local disk.
     *
     * The "local" disk is rooted at storage/app/private, so converted files
     * live at storage/app/private/converted-images/{batch}/... and are never
     * written to the public/ directory. Original uploads are not persisted;
     * they are only read from the request during conversion. Downloads are
     * streamed through this controller because the files are not public.
     */
    public function store(ConvertImagesRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $batchId = (string) Str::uuid();
        $targetFormat = Str::lower((string) $validated['format']);
        $quality = max(1, min(100, (int) $validated['quality']));

        $disk = Storage::disk('local');
        $outputDirectory = "converted-images/{$batchId}";

        $results = [];
        $successfulConversions = 0;

        foreach ($validated['images'] as $image) {
            $conversion = ImageConversion::create([
                'batch_id' => $batchId,
                'original_name' => $image->getClientOriginalName(),
                'original_size' => $image->getSize(),
                'mime_type' => $image->getMimeType(),
                'target_format' => $validated['format'],
                'quality' => $quality,
                'status' => 'pending',
            ]);

            try {
                $outputName = $this->outputFilename($conversion->original_name, $targetFormat);
                $outputPath = "{$outputDirectory}/{$outputName}";

                $convertedImage = Image::fromUpload($image)
                    ->orient()
                    ->toFormat($targetFormat)
                    ->quality($quality);

                if ($disk->put($outputPath, $convertedImage->toBytes()) === false) {
                    throw new \RuntimeException('The converted image could not be written to disk.');
                }

                $outputSize = $disk->size($outputPath) ?: null;

                $conversion->update([
                    'status' => 'success',
                    'output_name' => $outputName,
                    'output_path' => $outputPath,
                    'output_size' => $outputSize,
                    'error_message' => null,
                ]);

                $successfulConversions++;

                $results[] = [
                    'id' => (string) $conversion->id,
                    'filename' => $outputName,
                    'size' => $outputSize ?? $conversion->original_size,
                    'status' => 'success',
                    'download_url' => route('convert.download', $conversion),
                ];
            } catch (Throwable $exception) {
                report($exception);

                $conversion->update([
                    'status' => 'failed',
                    'error_message' => 'This image could not be converted. Try a different file or output format.',
                ]);

                $results[] = [
                    'id' => (string) $conversion->id,
                    'filename' => $conversion->original_name,
                    'size' => $conversion->original_size,
                    'status' => 'failed',
                    'error' => $conversion->error_message,
                ];
            }
        }

        // Every conversion failed, so the batch directory has no files to keep.
        if ($successfulConversions === 0) {
            $disk->deleteDirectory($outputDirectory);
        }

        return response()->json([
            'batch_id' => $batchId,
            'download_all_url' => route('convert.batch.download', ['batch' => $batchId]),
            'results' => $results,
        ], 201);
    }

    /**
     * Download a single converted image.
     */
    public function download(ImageConversion $imageConversion): BinaryFileResponse
    {
        abort_unless(
            $imageConversion->status === 'success' && $imageConversion->output_path,
            404,
        );

        $disk = Storage::disk('local');
        $outputPath = (string) $imageConversion->output_path;

        abort_unless($disk->exists($outputPath), 404);

        return response()->download(
            $disk->path($outputPath),
            $imageConversion->output_name ?? basename($outputPath),
        );
    }

    /**
     * Download all successful converted images for a batch as a zip archive.
     */
    public function downloadBatch(string $batch): BinaryFileResponse
    {
        $disk = Storage::disk('local');

        $conversions = ImageConversion::query()
            ->where('batch_id', $batch)
            ->where('status', 'success')
            ->whereNotNull('output_path')
            ->get();

        $files = $conversions
            ->map(function (ImageConversion $conversion) use ($disk): ?array {
                $outputPath = (string) $conversion->output_path;

                if (! $disk->exists($outputPath)) {
                    return null;
                }

                return [
                    'path' => $disk->path($outputPath),
                    'name' => $conversion->output_name ?? basename($outputPath),
                ];
            })
            ->filter()
            ->values();

        abort_if($files->isEmpty(), 404);

        $zipPath = tempnam(sys_get_temp_dir(), 'zui-conversions-');
        abort_if($zipPath === false, 500, 'Unable to create the download archive.');

        $zip = new ZipArchive;
        $opened = $zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE);

        if ($opened !== true) {
            @unlink($zipPath);
            abort(500, 'Unable to create the download archive.');
        }

        $usedNames = [];

        foreach ($files as $file) {
            $zip->addFile(
                $file['path'],
                $this->uniqueZipEntryName($file['name'], $usedNames),
            );
        }

        $zip->close();

        return response()
            ->download($zipPath, "converted-images-{$batch}.zip", [
                'Content-Type' => 'application/zip',
            ])
            ->deleteFileAfterSend(true);
    }

    /**
     * Build a safe, collision-resistant output filename.
     */
    private function outputFilename(string $originalName, string $targetFormat): string
    {
        $base = Str::slug(pathinfo($originalName, PATHINFO_FILENAME));

        if ($base === '') {
            $base = 'image';
        }

        return $base.'-'.Str::lower(Str::random(6)).'.'.$targetFormat;
    }

    /**
     * Ensure each file in the zip archive has a unique entry name.
     *
     * @param  array<string, int>  $usedNames
     */
    private function uniqueZipEntryName(string $name, array &$usedNames): string
    {
        $key = Str::lower($name);

        if (! isset($usedNames[$key])) {
            $usedNames[$key] = 1;

            return $name;
        }

        $usedNames[$key]++;
        $info = pathinfo($name);
        $base = $info['filename'];
        $extension = isset($info['extension']) && $info['extension'] !== ''
            ? '.'.$info['extension']
            : '';

        return $base."-{$usedNames[$key]}".$extension;
    }
}

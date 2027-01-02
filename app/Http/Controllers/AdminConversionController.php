<?php

namespace App\Http\Controllers;

use App\Models\ImageConversion;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminConversionController extends Controller
{
    private const PER_PAGE = 15;

    private const STATUSES = ['success', 'pending', 'failed'];

    /**
     * Show the paginated, filterable conversion history.
     */
    public function index(Request $request): Response
    {
        $filters = $this->filters($request);

        $conversions = $this->buildQuery($filters)
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(self::PER_PAGE)
            ->withQueryString();

        $conversions->through(fn (ImageConversion $conversion): array => [
            'id' => $conversion->id,
            'original_name' => $conversion->original_name,
            'mime_type' => $conversion->mime_type,
            'target_format' => $conversion->target_format,
            'status' => $conversion->status,
            'original_size' => (int) $conversion->original_size,
            'output_size' => $conversion->output_size !== null
                ? (int) $conversion->output_size
                : null,
            'error_message' => $conversion->error_message,
            'created_at' => $conversion->created_at?->toIso8601String(),
            'updated_at' => $conversion->updated_at?->toIso8601String(),
            'duration_seconds' => $this->durationSeconds($conversion),
        ]);

        return Inertia::render('admin/conversions', [
            'conversions' => $conversions,
            'filters' => [
                'status' => $filters['status'] ?? '',
                'search' => $filters['search'] ?? '',
            ],
        ]);
    }

    /**
     * Stream the filtered conversion records as a CSV file.
     */
    public function exportCsv(Request $request): StreamedResponse
    {
        $filters = $this->filters($request);
        $fileName = 'conversions-'.now()->format('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($filters): void {
            $handle = fopen('php://output', 'w');

            // UTF-8 BOM keeps Excel from misreading accented characters.
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'ID',
                'Created At (UTC)',
                'Updated At (UTC)',
                'Original Name',
                'Source MIME Type',
                'Target Format',
                'Quality',
                'Input Size (bytes)',
                'Output Size (bytes)',
                'Duration (seconds)',
                'Status',
                'Error Message',
                'Batch ID',
                'Output Name',
            ]);

            $this->buildQuery($filters)
                ->orderByDesc('created_at')
                ->orderByDesc('id')
                ->cursor()
                ->each(function (ImageConversion $conversion) use ($handle): void {
                    fputcsv($handle, array_map($this->csvSafe(...), [
                        $conversion->id,
                        $conversion->created_at?->format('Y-m-d H:i:s'),
                        $conversion->updated_at?->format('Y-m-d H:i:s'),
                        $conversion->original_name,
                        $conversion->mime_type,
                        $conversion->target_format,
                        $conversion->quality,
                        $conversion->original_size,
                        $conversion->output_size,
                        $this->durationSeconds($conversion),
                        $conversion->status,
                        $conversion->error_message,
                        $conversion->batch_id,
                        $conversion->output_name,
                    ]));
                });

            fclose($handle);
        }, $fileName, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /**
     * Normalize the status/search query parameters.
     *
     * @return array{status: string|null, search: string|null}
     */
    private function filters(Request $request): array
    {
        $status = strtolower(trim((string) $request->query('status', '')));

        if (! in_array($status, self::STATUSES, true)) {
            $status = null;
        }

        $search = trim((string) $request->query('search', ''));
        $search = mb_substr($search, 0, 255);

        return [
            'status' => $status,
            'search' => $search !== '' ? $search : null,
        ];
    }

    /**
     * Apply the status and filename/format search filters to a query.
     *
     * @param  array{status: string|null, search: string|null}  $filters
     */
    private function buildQuery(array $filters): Builder
    {
        return ImageConversion::query()
            ->when(
                $filters['status'] !== null,
                fn (Builder $query) => $query->where('status', $filters['status']),
            )
            ->when(
                $filters['search'] !== null,
                function (Builder $query) use ($filters): void {
                    $term = '%'.$this->escapeLike($filters['search']).'%';

                    $query->where(function (Builder $nested) use ($term): void {
                        $nested
                            ->where('original_name', 'like', $term)
                            ->orWhere('target_format', 'like', $term);
                    });
                },
            );
    }

    /**
     * Escape LIKE wildcards so user input is matched literally.
     */
    private function escapeLike(string $value): string
    {
        return str_replace(
            ['\\', '%', '_'],
            ['\\\\', '\\%', '\\_'],
            $value,
        );
    }

    /**
     * Conversion duration in whole seconds (created_at -> updated_at).
     */
    private function durationSeconds(ImageConversion $conversion): ?int
    {
        if (! $conversion->created_at || ! $conversion->updated_at) {
            return null;
        }

        return max(
            0,
            $conversion->updated_at->getTimestamp() - $conversion->created_at->getTimestamp(),
        );
    }

    /**
     * Guard CSV cells against formula injection from user-controlled text.
     */
    private function csvSafe(mixed $value): mixed
    {
        if (is_string($value) && $value !== '') {
            $firstCharacter = $value[0];

            if (in_array($firstCharacter, ['=', '+', '-', '@', "\t", "\r"], true)) {
                return "'".$value;
            }
        }

        return $value;
    }
}

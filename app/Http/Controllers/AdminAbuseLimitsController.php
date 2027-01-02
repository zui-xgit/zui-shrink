<?php

namespace App\Http\Controllers;

use App\Models\ImageConversion;
use Carbon\Carbon;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminAbuseLimitsController extends Controller
{
    /**
     * A single source file at or above this size is treated as "large".
     */
    private const LARGE_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

    /**
     * Batches crossing either threshold are flagged as high volume.
     */
    private const HIGH_VOLUME_BATCH_FILES = 10;

    private const HIGH_VOLUME_BATCH_BYTES = 100 * 1024 * 1024; // 100 MB

    private const BATCH_LIMIT = 10;

    private const ACTIVITY_LIMIT = 12;

    /**
     * Show the abuse & limits dashboard, built entirely from conversion records.
     */
    public function index(Request $request): Response
    {
        $sort = $request->input('sort') === 'largest' ? 'largest' : 'recent';

        $now = now();
        $hourAgo = $now->copy()->subHour();
        $twoHoursAgo = $now->copy()->subHours(2);
        $dayAgo = $now->copy()->subDay();

        $conversionsLastHour = ImageConversion::where('created_at', '>=', $hourAgo)->count();
        $conversionsPreviousHour = ImageConversion::whereBetween('created_at', [$twoHoursAgo, $hourAgo])->count();

        $failedLastHour = ImageConversion::where('created_at', '>=', $hourAgo)
            ->where('status', 'failed')
            ->count();
        $failedPreviousHour = ImageConversion::whereBetween('created_at', [$twoHoursAgo, $hourAgo])
            ->where('status', 'failed')
            ->count();

        $volumeLastHour = (int) ImageConversion::where('created_at', '>=', $hourAgo)->sum('original_size');
        $volumeLast24Hours = (int) ImageConversion::where('created_at', '>=', $dayAgo)->sum('original_size');

        $largestFile = ImageConversion::query()
            ->orderByDesc('original_size')
            ->first(['id', 'batch_id', 'original_name', 'original_size', 'created_at']);

        $largestBatch = ImageConversion::query()
            ->selectRaw('batch_id')
            ->selectRaw('SUM(original_size) as total_bytes')
            ->selectRaw('COUNT(*) as files_count')
            ->groupBy('batch_id')
            ->orderByDesc('total_bytes')
            ->first();

        $stats = [
            'conversions_last_hour' => (int) $conversionsLastHour,
            'conversions_previous_hour' => (int) $conversionsPreviousHour,
            'failed_last_hour' => (int) $failedLastHour,
            'failed_previous_hour' => (int) $failedPreviousHour,
            'volume_last_hour_bytes' => $volumeLastHour,
            'volume_24h_bytes' => $volumeLast24Hours,
            'largest_file_bytes' => $largestFile ? (int) $largestFile->original_size : null,
            'largest_file_name' => $largestFile?->original_name,
            'largest_file_batch_id' => $largestFile?->batch_id,
            'largest_file_at' => $largestFile?->created_at?->toIso8601String(),
            'largest_batch_bytes' => $largestBatch ? (int) $largestBatch->total_bytes : null,
            'largest_batch_files' => $largestBatch ? (int) $largestBatch->files_count : null,
            'largest_batch_id' => $largestBatch?->batch_id,
            'total_conversions' => ImageConversion::count(),
            'total_batches' => ImageConversion::distinct('batch_id')->count('batch_id'),
            'total_failed' => ImageConversion::where('status', 'failed')->count(),
            'generated_at' => $now->toIso8601String(),
        ];

        $batches = $this->batches($sort);
        $events = $this->activity();

        return Inertia::render('admin/abuse-limits', [
            'stats' => $stats,
            'batches' => $batches,
            'events' => $events,
            'batchSort' => $sort,
            'thresholds' => [
                'large_file_bytes' => self::LARGE_FILE_BYTES,
                'high_volume_batch_files' => self::HIGH_VOLUME_BATCH_FILES,
                'high_volume_batch_bytes' => self::HIGH_VOLUME_BATCH_BYTES,
            ],
        ]);
    }

    /**
     * Aggregate conversions into batches, ordered by recency or total volume.
     *
     * @return \Illuminate\Support\Collection<int, array<string, mixed>>
     */
    private function batches(string $sort)
    {
        $query = ImageConversion::query()
            ->select('batch_id')
            ->selectRaw('COUNT(*) as file_count')
            ->selectRaw('SUM(original_size) as total_input_bytes')
            ->selectRaw("SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) as success_count")
            ->selectRaw("SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed_count")
            ->selectRaw("SUM(CASE WHEN status NOT IN ('success', 'failed') THEN 1 ELSE 0 END) as pending_count")
            ->selectRaw('MIN(created_at) as first_at')
            ->selectRaw('MAX(created_at) as last_at')
            ->groupBy('batch_id');

        if ($sort === 'largest') {
            $query->orderByDesc('total_input_bytes')->orderByDesc('last_at');
        } else {
            $query->orderByDesc('last_at');
        }

        return $query->limit(self::BATCH_LIMIT)->get()->map(function (ImageConversion $row): array {
            return [
                'batch_id' => $row->batch_id,
                'file_count' => (int) $row->file_count,
                'total_input_bytes' => (int) $row->total_input_bytes,
                'success_count' => (int) $row->success_count,
                'failed_count' => (int) $row->failed_count,
                'pending_count' => (int) $row->pending_count,
                'first_at' => $this->iso($row->first_at),
                'last_at' => $this->iso($row->last_at),
            ];
        })->values();
    }

    /**
     * Recent conversions that failed or carried an unusually large source file.
     *
     * @return \Illuminate\Support\Collection<int, array<string, mixed>>
     */
    private function activity()
    {
        return ImageConversion::query()
            ->where(function ($query): void {
                $query->where('status', 'failed')
                    ->orWhere('original_size', '>=', self::LARGE_FILE_BYTES);
            })
            ->orderByDesc('created_at')
            ->limit(self::ACTIVITY_LIMIT)
            ->get([
                'id',
                'batch_id',
                'original_name',
                'original_size',
                'target_format',
                'status',
                'error_message',
                'created_at',
            ])
            ->map(function (ImageConversion $conversion): array {
                return [
                    'id' => $conversion->id,
                    'batch_id' => $conversion->batch_id,
                    'original_name' => $conversion->original_name,
                    'original_size' => (int) $conversion->original_size,
                    'target_format' => $conversion->target_format,
                    'status' => $conversion->status,
                    'error_message' => $conversion->error_message,
                    'created_at' => $conversion->created_at?->toIso8601String(),
                    'is_large' => (int) $conversion->original_size >= self::LARGE_FILE_BYTES,
                ];
            })
            ->values();
    }

    /**
     * Normalize aggregate date strings to ISO-8601 for the client.
     */
    private function iso(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        if ($value instanceof CarbonInterface) {
            return $value->toIso8601String();
        }

        return Carbon::parse($value)->toIso8601String();
    }
}

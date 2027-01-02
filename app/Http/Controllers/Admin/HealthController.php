<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ImageConversion;
use Inertia\Inertia;
use Inertia\Response;

class HealthController extends Controller
{
    /**
     * Number of recent failed conversions shown on the health page.
     */
    private const RECENT_FAILURES_LIMIT = 10;

    /**
     * Show the admin pipeline health dashboard.
     *
     * Every value is derived from the image_conversions table only; no
     * filesystem or storage state is inspected.
     */
    public function __invoke(): Response
    {
        $statusCounts = ImageConversion::query()
            ->selectRaw('status, COUNT(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        $count = static fn (string $status): int => (int) ($statusCounts[$status] ?? 0);

        $counts = [
            'pending' => $count('pending'),
            'processing' => $count('processing'),
            'success' => $count('success'),
            'failed' => $count('failed'),
        ];
        $counts['total'] = array_sum($counts);

        $since24h = now()->subDay();

        $oldestQueued = ImageConversion::query()
            ->whereIn('status', ['pending', 'processing'])
            ->oldest('created_at')
            ->first();

        $latestFailure = ImageConversion::query()
            ->where('status', 'failed')
            ->latest('created_at')
            ->first();

        $recentFailures = ImageConversion::query()
            ->where('status', 'failed')
            ->latest('created_at')
            ->limit(self::RECENT_FAILURES_LIMIT)
            ->get([
                'id',
                'original_name',
                'original_size',
                'target_format',
                'error_message',
                'created_at',
            ])
            ->map(static fn (ImageConversion $conversion): array => [
                'id' => $conversion->id,
                'original_name' => $conversion->original_name,
                'original_size' => $conversion->original_size,
                'target_format' => $conversion->target_format,
                'error_message' => $conversion->error_message,
                'created_at' => $conversion->created_at?->toIso8601String(),
            ])
            ->all();

        return Inertia::render('admin/health', [
            'report' => [
                'generated_at' => now()->toIso8601String(),
                'counts' => $counts,
                'failed_last_24h' => ImageConversion::query()
                    ->where('status', 'failed')
                    ->where('created_at', '>=', $since24h)
                    ->count(),
                'succeeded_last_24h' => ImageConversion::query()
                    ->where('status', 'success')
                    ->where('created_at', '>=', $since24h)
                    ->count(),
                'oldest_queued_at' => $oldestQueued?->created_at?->toIso8601String(),
                'latest_failure_at' => $latestFailure?->created_at?->toIso8601String(),
                'recent_failures' => $recentFailures,
            ],
        ]);
    }
}

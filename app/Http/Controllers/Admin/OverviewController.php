<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ImageConversion;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class OverviewController extends Controller
{
    /**
     * Number of days returned in the daily trend series (inclusive of today).
     * The frontend slices this down to the selected 7/30-day window.
     */
    private const TREND_DAYS = 30;

    /**
     * Maximum number of source/target formats returned in each ranking.
     */
    private const FORMAT_RANK_LIMIT = 5;

    /**
     * Show the admin overview dashboard.
     *
     * Every metric is aggregated from the image_conversions table only; no
     * filesystem or stored image is inspected.
     */
    public function __invoke(): Response
    {
        $now = now();

        $totalConversions = ImageConversion::query()->count();

        $conversionsToday = ImageConversion::query()
            ->where('created_at', '>=', $now->copy()->startOfDay())
            ->count();

        // ISO-8601 week: Monday is the first day of the week.
        $weekStartsAt = $now->copy()->startOfWeek(CarbonInterface::MONDAY);

        $conversionsThisWeek = ImageConversion::query()
            ->where('created_at', '>=', $weekStartsAt)
            ->count();

        $statusCounts = ImageConversion::query()
            ->selectRaw('status, COUNT(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        $successCount = (int) ($statusCounts['success'] ?? 0);
        $pendingCount = (int) ($statusCounts['pending'] ?? 0);
        $failedCount = (int) ($statusCounts['failed'] ?? 0);

        $successRate = $totalConversions > 0
            ? round($successCount / $totalConversions * 100, 1)
            : null;

        return Inertia::render('admin/overview', [
            'stats' => [
                'generated_at' => $now->toIso8601String(),
                'total_conversions' => $totalConversions,
                'conversions_today' => $conversionsToday,
                'conversions_this_week' => $conversionsThisWeek,
                'week_starts_at' => $weekStartsAt->toIso8601String(),
                'success_count' => $successCount,
                'pending_count' => $pendingCount,
                'failed_count' => $failedCount,
                'success_rate' => $successRate,
                'avg_processing_ms' => $this->averageProcessingMilliseconds(),
                'trend_days' => self::TREND_DAYS,
                'trend' => $this->dailyTrend($now),
                'top_sources' => $this->topFormats('mime_type'),
                'top_targets' => $this->topFormats('target_format'),
            ],
        ]);
    }

    /**
     * Average created_at -> updated_at duration for successful rows, in ms.
     *
     * Only successful conversions have a meaningful completion timestamp.
     * The expression is driver-aware so the same query runs on MySQL in
     * production and SQLite in the test suite.
     */
    private function averageProcessingMilliseconds(): ?float
    {
        $driver = DB::connection()->getDriverName();

        $expression = $driver === 'sqlite'
            ? '(julianday(updated_at) - julianday(created_at)) * 86400000'
            : 'TIMESTAMPDIFF(MICROSECOND, created_at, updated_at) / 1000';

        $average = ImageConversion::query()
            ->where('status', 'success')
            ->selectRaw("AVG({$expression}) as average")
            ->value('average');

        return $average === null ? null : round((float) $average, 1);
    }

    /**
     * Daily conversion counts for the last TREND_DAYS days, zero-filled.
     *
     * @return array<int, array{date: string, label: string, count: int}>
     */
    private function dailyTrend(CarbonInterface $now): array
    {
        $start = $now->copy()->subDays(self::TREND_DAYS - 1)->startOfDay();

        $rows = ImageConversion::query()
            ->where('created_at', '>=', $start)
            ->selectRaw('DATE(created_at) as day, COUNT(*) as aggregate')
            ->groupBy('day')
            ->pluck('aggregate', 'day');

        $points = [];
        $cursor = $start->copy();
        $end = $now->copy()->startOfDay();

        while ($cursor->lte($end)) {
            $date = $cursor->format('Y-m-d');

            $points[] = [
                'date' => $date,
                'label' => $cursor->format('M j'),
                'count' => (int) ($rows[$date] ?? 0),
            ];

            $cursor = $cursor->addDay();
        }

        return $points;
    }

    /**
     * Rank the most common values of a format column (mime_type/target_format).
     *
     * @return array<int, array{label: string, count: int}>
     */
    private function topFormats(string $column): array
    {
        return ImageConversion::query()
            ->selectRaw("{$column} as label, COUNT(*) as aggregate")
            ->groupBy($column)
            ->orderByDesc('aggregate')
            ->orderBy($column)
            ->limit(self::FORMAT_RANK_LIMIT)
            ->get()
            ->map(static function (ImageConversion $conversion): array {
                $label = $conversion->label;

                return [
                    'label' => ($label === null || $label === '') ? 'Unknown' : (string) $label,
                    'count' => (int) $conversion->aggregate,
                ];
            })
            ->all();
    }
}

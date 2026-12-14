<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AdminAnalyticsController extends Controller
{
    public function index(): JsonResponse
    {
        $today = CarbonImmutable::today();
        $startDate = $today->subDays(29);
        $records = DB::table('landing_page_daily_stats')
            ->whereBetween('visit_date', [$startDate->toDateString(), $today->toDateString()])
            ->get(['visit_date', 'page_views', 'unique_visitors'])
            ->keyBy('visit_date');

        $daily = collect(range(0, 29))
            ->map(function (int $daysAgo) use ($today, $records): array {
                $date = $today->subDays($daysAgo)->toDateString();
                $record = $records->get($date);

                return [
                    'date' => $date,
                    'page_views' => (int) ($record->page_views ?? 0),
                    'unique_visitors' => (int) ($record->unique_visitors ?? 0),
                ];
            })
            ->reverse()
            ->values();

        return response()->json([
            'today' => $this->summarize($today, $today),
            'last_7_days' => $this->summarize($today->subDays(6), $today),
            'last_30_days' => $this->summarize($startDate, $today),
            'daily' => $daily,
        ])->header('Cache-Control', 'no-store, private');
    }

    private function summarize(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $summary = DB::table('landing_page_daily_stats')
            ->whereBetween('visit_date', [$from->toDateString(), $to->toDateString()])
            ->selectRaw(
                'COALESCE(SUM(page_views), 0) as page_views, COALESCE(SUM(unique_visitors), 0) as unique_visitors'
            )
            ->first();

        return [
            'page_views' => (int) $summary->page_views,
            'unique_visitors' => (int) $summary->unique_visitors,
        ];
    }
}

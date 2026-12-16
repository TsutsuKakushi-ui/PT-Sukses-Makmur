<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class TrackLandingPageVisit
{
    private const UNIQUE_VISIT_SESSION_KEY = 'landing_page_analytics.unique_visit_date';

    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        if (
            ! $request->isMethod('GET')
            || $request->path() !== '/'
            || ! $response->isSuccessful()
            || ! $request->hasSession()
            || $request->user()?->is_admin
        ) {
            return $response;
        }

        $today = now()->toDateString();
        $session = $request->session();
        $uniqueIncrement = $session->get(self::UNIQUE_VISIT_SESSION_KEY) === $today ? 0 : 1;
        $now = now();

        DB::table('landing_page_daily_stats')->upsert(
            [[
                'visit_date' => $today,
                'page_views' => 1,
                'unique_visitors' => $uniqueIncrement,
                'created_at' => $now,
                'updated_at' => $now,
            ]],
            ['visit_date'],
            [
                'page_views' => DB::raw('landing_page_daily_stats.page_views + 1'),
                'unique_visitors' => DB::raw('landing_page_daily_stats.unique_visitors + '.$uniqueIncrement),
                'updated_at' => $now,
            ]
        );

        if ($uniqueIncrement === 1) {
            $session->put(self::UNIQUE_VISIT_SESSION_KEY, $today);
        }

        return $response;
    }
}

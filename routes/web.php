<?php

use App\Http\Controllers\Admin\AdminAuthController;
use App\Http\Controllers\Admin\AdminAnalyticsController;
use App\Http\Controllers\Admin\AdminCategoryController;
use App\Http\Controllers\Admin\AdminProductController;
use App\Http\Middleware\TrackLandingPageVisit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\URL;

Route::prefix('dsm-admin')->group(function (): void {
    Route::get('/', fn () => view('admin'))->name('admin.home');

    // Halaman reset password memakai view admin; React membaca token dari URL.
    Route::get('/reset-password/{token}', fn () => view('admin'))->name('password.reset');

    Route::get('/session', [AdminAuthController::class, 'session']);
    Route::post('/login', [AdminAuthController::class, 'login'])->middleware('throttle:5,1');
    Route::post('/forgot-password', [AdminAuthController::class, 'forgotPassword'])->middleware('throttle:5,1');
    Route::post('/reset-password', [AdminAuthController::class, 'resetPassword'])->middleware('throttle:5,1');
    Route::post('/logout', [AdminAuthController::class, 'logout']);

    Route::middleware('dsm.admin')->group(function (): void {
        Route::post('/change-password', [AdminAuthController::class, 'changePassword']);
        Route::get('/insights', fn () => view('admin'))->name('admin.insights');
        Route::get('/insights/data', [AdminAnalyticsController::class, 'index']);

        // Landing page hanya boleh dibuka admin lewat tombol di navbar admin.
        Route::get('/preview', fn () => redirect()->to(
            URL::temporarySignedRoute('public.home', now()->addMinutes(30))
        ))->name('admin.preview');

        Route::get('/categories', [AdminCategoryController::class, 'index']);
        Route::post('/categories', [AdminCategoryController::class, 'store']);
        Route::put('/categories/{category}', [AdminCategoryController::class, 'update']);
        Route::delete('/categories/{category}', [AdminCategoryController::class, 'destroy']);

        Route::get('/products', [AdminProductController::class, 'index']);
        Route::post('/products/analyze', [AdminProductController::class, 'analyze']);
        Route::post('/products', [AdminProductController::class, 'store']);
        Route::put('/products/{product}', [AdminProductController::class, 'update']);
        Route::delete('/products/{product}', [AdminProductController::class, 'destroy']);
    });
});

Route::get('/{any?}', function (Request $request) {
    return view('app', [
        'adminAuthenticated' => $request->user()?->is_admin === true,
    ]);
})
    ->where('any', '^(?!api|storage|up|dsm-admin).*$')
    ->middleware(['dsm.public', TrackLandingPageVisit::class])
    ->name('public.home');

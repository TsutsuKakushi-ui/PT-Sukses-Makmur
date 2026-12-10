<?php

use App\Http\Controllers\Api\ProductController;
use Illuminate\Support\Facades\Route;

Route::prefix('products')->group(function (): void {
    Route::get('/', [ProductController::class, 'index']);
    Route::post('/search-by-image', [ProductController::class, 'searchByImage'])->middleware('throttle:10,1');
    Route::get('/{identifier}', [ProductController::class, 'show']);
});

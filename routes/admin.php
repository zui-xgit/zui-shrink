<?php

use App\Http\Controllers\Admin\HealthController;
use App\Http\Controllers\Admin\OverviewController;
use App\Http\Controllers\AdminAbuseLimitsController;
use App\Http\Controllers\AdminConversionController;
use App\Http\Controllers\AdminController;
use Illuminate\Support\Facades\Route;

Route::get('admin', [AdminController::class, 'show'])->middleware('guest');

Route::middleware(['auth'])->group(function () {
    Route::get('admin/overview', OverviewController::class)->name('admin.overview');
    Route::get('admin/conversions', [AdminConversionController::class, 'index'])->name('admin.conversions');
    Route::get('admin/conversions/export', [AdminConversionController::class, 'exportCsv'])->name('admin.conversions.export');
    Route::get('admin/health', HealthController::class)->name('admin.health');
    Route::get('admin/abuse-limits', [AdminAbuseLimitsController::class, 'index'])->name('admin.abuse-limits');
    Route::inertia('admin/settings', 'admin/settings')->name('admin.settings');
});

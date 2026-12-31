<?php

use App\Http\Controllers\AdminController;
use Illuminate\Support\Facades\Route;

    
Route::get('admin', [AdminController::class, 'show'])->middleware('guest');

Route::middleware(['auth'])->group(function () {
    Route::inertia('admin/overview', 'admin/overview')->name('admin.overview');
    Route::inertia('admin/conversions', 'admin/conversions')->name('admin.conversions');
    Route::inertia('admin/health', 'admin/health')->name('admin.health');
    Route::inertia('admin/abuse-limits', 'admin/abuse-limits')->name('admin.abuse-limits');
    Route::inertia('admin/settings', 'admin/settings')->name('admin.settings');
});

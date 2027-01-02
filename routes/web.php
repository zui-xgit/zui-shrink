<?php

use App\Http\Controllers\ImageConversionController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'convert')->name('home');
Route::post('convert', [ImageConversionController::class, 'store'])->name('convert.store');
Route::get('convert/batch/{batch}/download', [ImageConversionController::class, 'downloadBatch'])
    ->whereUuid('batch')
    ->name('convert.batch.download');
Route::get('convert/{imageConversion}/download', [ImageConversionController::class, 'download'])
    ->whereNumber('imageConversion')
    ->name('convert.download');
Route::inertia('privacy', 'privacy')->name('privacy');
Route::inertia('terms', 'terms')->name('terms');

require __DIR__.'/admin.php';
require __DIR__.'/settings.php';

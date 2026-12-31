<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('image_conversions', function (Blueprint $table) {
            $table->id();
            $table->uuid('batch_id')->index();
            $table->string('original_name');
            $table->string('original_path');
            $table->unsignedBigInteger('original_size');
            $table->string('mime_type')->nullable();
            $table->string('target_format', 16);
            $table->unsignedTinyInteger('quality');
            $table->unsignedInteger('max_width')->nullable();
            $table->string('status', 20)->default('pending')->index();
            $table->string('output_name')->nullable();
            $table->string('output_path')->nullable();
            $table->unsignedBigInteger('output_size')->nullable();
            $table->text('error_message')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('image_conversions');
    }
};

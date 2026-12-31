<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ImageConversion extends Model
{
    protected $fillable = [
        'batch_id',
        'original_name',
        'original_path',
        'original_size',
        'mime_type',
        'target_format',
        'quality',
        'max_width',
        'status',
        'output_name',
        'output_path',
        'output_size',
        'error_message',
    ];

    protected function casts(): array
    {
        return [
            'original_size' => 'integer',
            'quality' => 'integer',
            'max_width' => 'integer',
            'output_size' => 'integer',
        ];
    }
}

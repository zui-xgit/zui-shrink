<?php

namespace App\Http\Controllers;

use App\Http\Requests\ConvertImagesRequest;
use App\Models\ImageConversion;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class ImageConversionController extends Controller
{
    /**
     * Validate and store the images queued for conversion.
     */
    public function store(ConvertImagesRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $batchId = (string) Str::uuid();
        $results = [];

        foreach ($validated['images'] as $image) {
            $path = $image->store("conversions/{$batchId}", 'local');

            $conversion = ImageConversion::create([
                'batch_id' => $batchId,
                'original_name' => $image->getClientOriginalName(),
                'original_path' => $path,
                'original_size' => $image->getSize(),
                'mime_type' => $image->getMimeType(),
                'target_format' => $validated['format'],
                'quality' => (int) $validated['quality'],
                'max_width' => isset($validated['max_width']) ? (int) $validated['max_width'] : null,
                'status' => 'pending',
            ]);

            $results[] = [
                'id' => (string) $conversion->id,
                'filename' => $conversion->original_name,
                'size' => $conversion->original_size,
                'status' => 'pending',
            ];
        }

        return response()->json([
            'batch_id' => $batchId,
            'results' => $results,
        ], 201);
    }
}

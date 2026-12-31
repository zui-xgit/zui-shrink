<?php

namespace Tests\Feature;

use App\Models\ImageConversion;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ImageConversionTest extends TestCase
{
    use RefreshDatabase;

    public function test_images_are_required(): void
    {
        $response = $this->postJson('/convert', [
            'format' => 'WebP',
            'quality' => 80,
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['images']);
    }

    public function test_at_most_ten_images_are_allowed(): void
    {
        $images = array_map(
            fn (int $index) => UploadedFile::fake()->image("image-{$index}.png"),
            range(1, 11),
        );

        $response = $this->postJson('/convert', [
            'images' => $images,
            'format' => 'WebP',
            'quality' => 80,
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['images']);
        $this->assertDatabaseEmpty('image_conversions');
    }

    public function test_each_image_must_be_30mb_or_smaller(): void
    {
        $response = $this->postJson('/convert', [
            'images' => [UploadedFile::fake()->create('huge.png', 30721, 'image/png')],
            'format' => 'WebP',
            'quality' => 80,
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['images.0']);
    }

    public function test_non_image_files_are_rejected(): void
    {
        $response = $this->postJson('/convert', [
            'images' => [UploadedFile::fake()->create('notes.pdf', 10, 'application/pdf')],
            'format' => 'WebP',
            'quality' => 80,
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['images.0']);
    }

    public function test_valid_images_are_stored_for_conversion(): void
    {
        Storage::fake('local');

        $response = $this->postJson('/convert', [
            'images' => [
                UploadedFile::fake()->image('first.png'),
                UploadedFile::fake()->image('second.webp'),
            ],
            'format' => 'WebP',
            'quality' => 80,
            'max_width' => 1200,
        ]);

        $response->assertCreated()
            ->assertJsonCount(2, 'results');

        $this->assertSame(2, ImageConversion::count());

        $conversion = ImageConversion::first();
        $this->assertSame('first.png', $conversion->original_name);
        $this->assertSame('WebP', $conversion->target_format);
        $this->assertSame(80, $conversion->quality);
        $this->assertSame(1200, $conversion->max_width);
        $this->assertSame('pending', $conversion->status);
        Storage::disk('local')->assertExists($conversion->original_path);
    }
}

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

    protected function tearDown(): void
    {
        if (class_exists(ImageConversion::class)) {
            $storage = Storage::disk('local');

            ImageConversion::query()
                ->pluck('batch_id')
                ->unique()
                ->each(function (string $batchId) use ($storage): void {
                    $storage->deleteDirectory("converted-images/{$batchId}");
                });
        }

        parent::tearDown();
    }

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

    public function test_valid_images_are_converted_and_recorded(): void
    {
        Storage::fake('local');

        $response = $this->postJson('/convert', [
            'images' => [
                UploadedFile::fake()->image('first.png'),
                UploadedFile::fake()->image('second.webp'),
            ],
            'format' => 'WebP',
            'quality' => 80,
        ]);

        $response->assertCreated()
            ->assertJsonCount(2, 'results')
            ->assertJsonPath('results.0.status', 'success')
            ->assertJsonPath('results.1.status', 'success');

        $this->assertSame(2, ImageConversion::count());

        $conversion = ImageConversion::firstOrFail();
        $this->assertSame('first.png', $conversion->original_name);
        $this->assertSame('WebP', $conversion->target_format);
        $this->assertSame(80, $conversion->quality);
        $this->assertSame('success', $conversion->status);
        $this->assertNotNull($conversion->output_name);
        $this->assertNotNull($conversion->output_path);
        $this->assertStringStartsWith('converted-images/', $conversion->output_path);
        $this->assertGreaterThan(0, $conversion->output_size);

        Storage::disk('local')->assertExists($conversion->output_path);
    }

    public function test_a_converted_image_can_be_downloaded(): void
    {
        Storage::fake('local');

        $this->postJson('/convert', [
            'images' => [UploadedFile::fake()->image('download-me.png')],
            'format' => 'PNG',
            'quality' => 90,
        ])->assertCreated();

        $conversion = ImageConversion::firstOrFail();

        $this->get(route('convert.download', $conversion))
            ->assertOk()
            ->assertHeader('Content-Type', 'image/png')
            ->assertHeader('Content-Disposition');
    }

    public function test_all_images_in_a_batch_can_be_downloaded_as_a_zip(): void
    {
        Storage::fake('local');

        $response = $this->postJson('/convert', [
            'images' => [
                UploadedFile::fake()->image('one.png'),
                UploadedFile::fake()->image('two.png'),
            ],
            'format' => 'WebP',
            'quality' => 80,
        ])->assertCreated();

        $batchId = $response->json('batch_id');

        $this->get(route('convert.batch.download', ['batch' => $batchId]))
            ->assertOk()
            ->assertHeader('Content-Type', 'application/zip');
    }
}

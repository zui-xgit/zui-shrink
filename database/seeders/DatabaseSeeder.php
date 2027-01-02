<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {

        $this->clearPrivateStoredImages();

        User::factory()->create([
            'name' => 'Benard Benny',
            'email' => 'benardbenny90@gmail.com',
        ]);
    }

    private function clearPrivateStoredImages(): void
    {
        $disk = Storage::disk('local');
        $disk->deleteDirectory('converted-images');
    }
}

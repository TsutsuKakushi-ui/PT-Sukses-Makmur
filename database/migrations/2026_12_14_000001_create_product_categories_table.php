<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_categories', function (Blueprint $table): void {
            $table->id();
            $table->string('name', 100)->unique();
            $table->string('slug', 120)->unique();
            $table->boolean('is_default')->default(false);
            $table->unsignedInteger('sort_order')->default(100);
            $table->timestamps();
        });

        $now = now();
        $defaults = [
            ['name' => 'Kemasan Plastik', 'sort_order' => 10],
            ['name' => 'Kemasan Kertas', 'sort_order' => 20],
            ['name' => 'Bahan Roti', 'sort_order' => 30],
            ['name' => 'Lainnya', 'sort_order' => 999],
        ];

        foreach ($defaults as $item) {
            DB::table('product_categories')->insert([
                'name' => $item['name'],
                'slug' => Str::slug($item['name']),
                'is_default' => true,
                'sort_order' => $item['sort_order'],
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }

        if (Schema::hasTable('products')) {
            $existing = DB::table('products')
                ->whereNotNull('category')
                ->distinct()
                ->pluck('category');

            foreach ($existing as $categoryName) {
                $trimmed = trim((string) $categoryName);
                if ($trimmed === '') {
                    continue;
                }

                $alreadyExists = DB::table('product_categories')
                    ->whereRaw('lower(name) = ?', [Str::lower($trimmed)])
                    ->exists();

                if (! $alreadyExists) {
                    $baseSlug = Str::slug($trimmed) ?: 'kategori';
                    $slug = $baseSlug;
                    $suffix = 2;
                    while (DB::table('product_categories')->where('slug', $slug)->exists()) {
                        $slug = "{$baseSlug}-{$suffix}";
                        $suffix++;
                    }

                    DB::table('product_categories')->insert([
                        'name' => Str::limit($trimmed, 100, ''),
                        'slug' => $slug,
                        'is_default' => false,
                        'sort_order' => 100,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                }
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('product_categories');
    }
};

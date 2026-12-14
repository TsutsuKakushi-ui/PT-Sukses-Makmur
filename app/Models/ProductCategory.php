<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class ProductCategory extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'is_default',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'is_default' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public static function normalizeName(string $name): string
    {
        $collapsed = preg_replace('/\s+/', ' ', trim($name));

        return Str::limit($collapsed ?? trim($name), 100, '');
    }

    public static function syncDefaults(): void
    {
        if (! Schema::hasTable('product_categories')) {
            return;
        }

        $defaults = [
            'Kemasan Plastik' => 10,
            'Kemasan Kertas' => 20,
            'Bahan Roti' => 30,
            'Lainnya' => 999,
        ];

        foreach ($defaults as $name => $order) {
            $exists = static::query()
                ->whereRaw('lower(name) = ?', [Str::lower($name)])
                ->exists();

            if (! $exists) {
                static::query()->create([
                    'name' => $name,
                    'slug' => static::generateUniqueSlug($name),
                    'is_default' => true,
                    'sort_order' => $order,
                ]);
            }
        }
    }

    /**
     * @return array<int, string>
     */
    public static function orderedNames(): array
    {
        if (! Schema::hasTable('product_categories')) {
            return Product::CATEGORIES;
        }

        static::syncDefaults();

        return static::query()
            ->orderBy('sort_order')
            ->orderBy('name')
            ->pluck('name')
            ->all();
    }

    public static function findCaseInsensitive(string $name): ?self
    {
        $normalized = static::normalizeName($name);
        if ($normalized === '') {
            return null;
        }

        return static::query()
            ->whereRaw('lower(name) = ?', [Str::lower($normalized)])
            ->first();
    }

    public static function findOrCreateByName(string $name): self
    {
        static::syncDefaults();

        $normalized = static::normalizeName($name);
        $existing = static::findCaseInsensitive($normalized);
        if ($existing) {
            return $existing;
        }

        return static::query()->create([
            'name' => $normalized,
            'slug' => static::generateUniqueSlug($normalized),
            'is_default' => false,
            'sort_order' => 100,
        ]);
    }

    public static function generateUniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $baseSlug = Str::slug($name) ?: 'kategori';
        $slug = $baseSlug;
        $counter = 2;

        while (static::query()
            ->where('slug', $slug)
            ->when($ignoreId, fn ($query) => $query->where('id', '!=', $ignoreId))
            ->exists()
        ) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}

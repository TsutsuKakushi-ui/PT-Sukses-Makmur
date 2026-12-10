<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Product extends Model
{
    public const CATEGORIES = [
        'Kemasan Plastik',
        'Kemasan Kertas',
        'Bahan Roti',
        'Lainnya',
    ];

    public const GROUPS = [
        'Wadah & Thinwall',
        'Kantong Plastik',
        'Gelas Cup & Sedotan',
        'Plastik Kemasan & Pouch',
        'Dus & Kotak Kertas',
        'Kemasan & Alas Kertas',
        'Tepung & Bahan Kering',
        'Margarin & Mentega',
        'Cokelat & Topping',
        'Gula & Pemanis',
        'Ragi & Pengembang',
        'Bahan Tambahan Roti',
        'Lainnya',
    ];

    /**
     * Group yang valid untuk setiap kategori. Dipakai untuk menjaga agar
     * kategori dan group tidak saling bertentangan.
     *
     * @var array<string, array<int, string>>
     */
    public const GROUPS_BY_CATEGORY = [
        'Kemasan Plastik' => [
            'Wadah & Thinwall',
            'Kantong Plastik',
            'Gelas Cup & Sedotan',
            'Plastik Kemasan & Pouch',
        ],
        'Kemasan Kertas' => [
            'Dus & Kotak Kertas',
            'Kemasan & Alas Kertas',
        ],
        'Bahan Roti' => [
            'Tepung & Bahan Kering',
            'Margarin & Mentega',
            'Cokelat & Topping',
            'Gula & Pemanis',
            'Ragi & Pengembang',
            'Bahan Tambahan Roti',
        ],
        'Lainnya' => [
            'Lainnya',
        ],
    ];

    /**
     * @return array<int, string>
     */
    public static function groupsForCategory(string $category): array
    {
        return self::GROUPS_BY_CATEGORY[$category] ?? ['Lainnya'];
    }

    public static function defaultGroupForCategory(string $category): string
    {
        return self::groupsForCategory($category)[0] ?? 'Lainnya';
    }

    protected $fillable = [
        'name',
        'slug',
        'description',
        'category',
        'normalized_term',
        'detected_language',
        'product_group',
        'search_keywords',
        'search_text',
        'ai_metadata',
        'manual_override',
        'price',
        'discount_price',
        'unit',
        'min_order',
        'image',
        'is_featured',
        'is_available',
        'is_published',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'discount_price' => 'integer',
            'min_order' => 'integer',
            'search_keywords' => 'array',
            'ai_metadata' => 'array',
            'manual_override' => 'boolean',
            'is_featured' => 'boolean',
            'is_available' => 'boolean',
            'is_published' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Product $product): void {
            if (empty($product->slug)) {
                $product->slug = static::generateUniqueSlug($product->name);
            }
        });
    }

    public static function generateUniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $baseSlug = Str::slug($name) ?: 'produk';
        $slug = $baseSlug;
        $counter = 2;

        while (static::query()
            ->where('slug', $slug)
            ->when($ignoreId, fn (Builder $query) => $query->where('id', '!=', $ignoreId))
            ->exists()
        ) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        return $slug;
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_published', true);
    }

    public function scopeFeatured(Builder $query): Builder
    {
        return $query->where('is_featured', true);
    }
}

<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ProductLexicon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AdminCategoryController extends Controller
{
    public function index(): JsonResponse
    {
        return response()
            ->json(['data' => self::listWithCounts()])
            ->header('Cache-Control', 'no-store, private');
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:100'],
        ]);

        $name = ProductCategory::normalizeName($validated['name']);
        if (mb_strlen($name) < 2) {
            return $this->nameError('Nama kategori minimal 2 karakter.');
        }

        if (Str::lower($name) === 'semua') {
            return $this->nameError('Nama "Semua" dipakai sistem. Gunakan nama kategori lain.');
        }

        ProductCategory::syncDefaults();

        if (ProductCategory::findCaseInsensitive($name)) {
            return $this->nameError('Kategori tersebut sudah tersedia.');
        }

        $category = ProductCategory::query()->create([
            'name' => $name,
            'slug' => ProductCategory::generateUniqueSlug($name),
            'is_default' => false,
            'sort_order' => 100,
        ]);

        return response()->json(['data' => self::present($category, 0)], 201);
    }

    public function update(Request $request, ProductCategory $category): JsonResponse
    {
        if ($category->is_default) {
            return response()->json([
                'message' => 'Kategori bawaan sistem tidak dapat diubah namanya.',
            ], 422);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:100'],
        ]);

        $name = ProductCategory::normalizeName($validated['name']);
        if (mb_strlen($name) < 2) {
            return $this->nameError('Nama kategori minimal 2 karakter.');
        }

        if (Str::lower($name) === 'semua') {
            return $this->nameError('Nama "Semua" dipakai sistem. Gunakan nama kategori lain.');
        }

        $duplicate = ProductCategory::findCaseInsensitive($name);
        if ($duplicate && $duplicate->id !== $category->id) {
            return $this->nameError('Nama kategori sudah dipakai.');
        }

        $oldName = $category->name;

        DB::transaction(function () use ($category, $name, $oldName): void {
            $category->name = $name;
            $category->slug = ProductCategory::generateUniqueSlug($name, $category->id);
            $category->save();

            if ($oldName !== $name) {
                Product::query()
                    ->where('category', $oldName)
                    ->update(['category' => $name]);

                ProductLexicon::query()
                    ->where('category', $oldName)
                    ->update(['category' => $name]);
            }
        });

        $productCount = Product::query()->where('category', $category->name)->count();

        return response()->json(['data' => self::present($category, $productCount)]);
    }

    public function destroy(Request $request, ProductCategory $category): JsonResponse
    {
        if ($category->is_default) {
            return response()->json([
                'message' => 'Kategori bawaan sistem tidak dapat dihapus.',
            ], 422);
        }

        $productCount = Product::query()->where('category', $category->name)->count();

        if ($productCount > 0 && ! $request->boolean('reassign')) {
            return response()->json([
                'message' => "Kategori \"{$category->name}\" masih dipakai oleh {$productCount} produk.",
                'product_count' => $productCount,
            ], 422);
        }

        DB::transaction(function () use ($category, $productCount): void {
            if ($productCount > 0) {
                Product::query()
                    ->where('category', $category->name)
                    ->update(['category' => 'Lainnya']);
            }

            ProductLexicon::query()
                ->where('category', $category->name)
                ->update(['category' => 'Lainnya']);

            $category->delete();
        });

        return response()->json(['deleted' => true]);
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public static function listWithCounts(): array
    {
        ProductCategory::syncDefaults();

        $counts = Product::query()
            ->selectRaw('category, COUNT(*) as total')
            ->groupBy('category')
            ->pluck('total', 'category');

        foreach ($counts->keys() as $existingName) {
            $trimmed = trim((string) $existingName);
            if ($trimmed !== '') {
                ProductCategory::findOrCreateByName($trimmed);
            }
        }

        return ProductCategory::query()
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->map(fn (ProductCategory $category): array => self::present(
                $category,
                (int) ($counts[$category->name] ?? 0)
            ))
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    public static function present(ProductCategory $category, int $productCount): array
    {
        return [
            'id' => $category->id,
            'name' => $category->name,
            'slug' => $category->slug,
            'is_default' => $category->is_default,
            'product_count' => $productCount,
        ];
    }

    private function nameError(string $message): JsonResponse
    {
        return response()->json([
            'message' => $message,
            'errors' => ['name' => [$message]],
        ], 422);
    }
}

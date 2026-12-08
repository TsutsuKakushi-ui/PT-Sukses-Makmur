<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Support\ProductCategoryClassifier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class AdminProductController extends Controller
{
    public function index(): JsonResponse
    {
        $products = Product::query()
            ->orderByDesc('created_at')
            ->get(['id', 'name', 'description', 'category', 'image', 'created_at', 'updated_at'])
            ->map(fn (Product $product): array => $this->present($product));

        return response()->json(['data' => $products])->header('Cache-Control', 'no-store, private');
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $product = new Product([
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'slug' => Product::generateUniqueSlug($validated['name']),
            'category' => ProductCategoryClassifier::classify($validated['name']),
            'price' => null,
            'discount_price' => null,
            'unit' => 'pack',
            'min_order' => 1,
            'is_featured' => false,
            'is_available' => true,
            'is_published' => true,
        ]);

        if ($request->hasFile('image')) {
            $product->image = $this->storeImage($request);
        }

        $product->save();

        return response()->json(['data' => $this->present($product)], 201);
    }

    public function update(Request $request, Product $product): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $oldImage = $product->image;
        $product->name = $validated['name'];
        if (array_key_exists('description', $validated)) {
            $product->description = $validated['description'];
        }
        $product->slug = Product::generateUniqueSlug($validated['name'], $product->id);
        $product->category = ProductCategoryClassifier::classify($validated['name']);

        if ($request->hasFile('image')) {
            $product->image = $this->storeImage($request);
        }

        $product->save();

        if ($oldImage && $oldImage !== $product->image) {
            $this->deleteImage($oldImage);
        }

        return response()->json(['data' => $this->present($product)]);
    }

    public function destroy(Product $product): JsonResponse
    {
        $image = $product->image;
        $product->delete();

        if ($image) {
            $this->deleteImage($image);
        }

        return response()->json(['deleted' => true]);
    }

    private function present(Product $product): array
    {
        $imageUrl = $product->image;
        $publicDisk = Storage::disk('public');

        if ($imageUrl && config('filesystems.disks.public.driver') === 'local') {
            $diskUrl = $publicDisk->url('');
            $diskPath = parse_url($diskUrl, PHP_URL_PATH);
            $diskPath = rtrim(is_string($diskPath) ? $diskPath : '/storage', '/');

            if (! str_starts_with($imageUrl, 'http') && ! str_starts_with($imageUrl, '/')) {
                $imageUrl = $diskPath.'/'.ltrim($imageUrl, '/');
            } elseif (str_starts_with($imageUrl, 'http')) {
                $imagePath = parse_url($imageUrl, PHP_URL_PATH);
                $imageHost = parse_url($imageUrl, PHP_URL_HOST);
                $appHost = parse_url((string) config('app.url'), PHP_URL_HOST);

                if (
                    is_string($imagePath)
                    && $imageHost === $appHost
                    && str_starts_with($imagePath, $diskPath.'/')
                ) {
                    $imageUrl = $imagePath;
                }
            }
        } elseif ($imageUrl && ! str_starts_with($imageUrl, 'http') && ! str_starts_with($imageUrl, '/')) {
            $imageUrl = $publicDisk->url($imageUrl);
        }

        return [
            'id' => $product->id,
            'name' => $product->name,
            'description' => $product->description,
            'category' => $product->category,
            'image' => $product->image,
            'image_url' => $imageUrl,
            'created_at' => $product->created_at,
            'updated_at' => $product->updated_at,
        ];
    }

    private function storeImage(Request $request): string
    {
        $path = $request->file('image')->store('product-images', 'public');
        if ($path === false) {
            throw new RuntimeException('Gagal menyimpan gambar produk.');
        }

        return $path;
    }

    private function deleteImage(string $image): void
    {
        if (str_starts_with($image, 'http')) {
            return;
        }

        $disk = Storage::disk('public');
        if ($disk->exists($image) && ! $disk->delete($image)) {
            throw new RuntimeException('Gagal menghapus gambar produk.');
        }
    }
}

<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Support\MultilingualLexicon;
use App\Support\ProductIntelligenceService;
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
            ->get([
                'id',
                'name',
                'description',
                'category',
                'normalized_term',
                'detected_language',
                'product_group',
                'search_keywords',
                'ai_metadata',
                'manual_override',
                'image',
                'created_at',
                'updated_at',
            ])
            ->map(fn (Product $product): array => $this->present($product));

        return response()->json([
            'data' => $products,
            'categories' => AdminCategoryController::listWithCounts(),
        ])->header('Cache-Control', 'no-store, private');
    }

    public function analyze(Request $request, ProductIntelligenceService $intelligence): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'product_id' => ['nullable', 'integer', 'exists:products,id'],
        ]);

        $uploadedImage = $request->file('image');
        $existingProduct = isset($validated['product_id'])
            ? Product::query()->findOrFail((int) $validated['product_id'])
            : null;
        $image = $uploadedImage ?: $existingProduct?->image;
        $analysis = $intelligence->analyze(
            $validated['name'],
            $validated['description'] ?? null,
            $image,
            $uploadedImage?->getClientOriginalName(),
            isset($validated['product_id']) ? (int) $validated['product_id'] : null
        );

        return response()->json(['data' => $analysis]);
    }

    public function store(Request $request, ProductIntelligenceService $intelligence): JsonResponse
    {
        $validated = $this->validateProduct($request);
        $image = $request->file('image');
        $analysis = $intelligence->analyze(
            $validated['name'],
            $validated['description'] ?? null,
            $image,
            $image?->getClientOriginalName()
        );
        $submittedCategory = isset($validated['category'])
            ? ProductCategory::normalizeName((string) $validated['category'])
            : '';
        $hasSubmittedCategory = $submittedCategory !== '';
        $category = $hasSubmittedCategory
            ? ProductCategory::findOrCreateByName($submittedCategory)->name
            : $analysis['category'];
        $manualOverride = $request->boolean('manual_override') || $hasSubmittedCategory;
        $defaultGroup = $category === $analysis['category']
            ? $analysis['product_group']
            : Product::defaultGroupForCategory($category);
        $submittedGroup = isset($validated['product_group']) ? trim((string) $validated['product_group']) : '';
        $group = $manualOverride
            ? ($submittedGroup !== '' ? $submittedGroup : $defaultGroup)
            : $analysis['product_group'];

        $product = new Product([
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'slug' => Product::generateUniqueSlug($validated['name']),
            'category' => $category,
            'normalized_term' => $validated['normalized_term'] ?? $analysis['normalized_term'],
            'detected_language' => $analysis['detected_language'],
            'product_group' => $group,
            'search_keywords' => $analysis['search_keywords'],
            'search_text' => $this->buildSearchText($validated, $analysis, $category, $group),
            'ai_metadata' => $analysis['ai_metadata'],
            'manual_override' => $manualOverride,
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
        if ($request->boolean('learn_terms')) {
            MultilingualLexicon::learnFromCorrection(
                $product->name,
                $product->category,
                $product->product_group,
                $product->normalized_term,
                $product->detected_language ?: 'custom'
            );
        }

        return response()->json(['data' => $this->present($product)], 201);
    }

    public function update(Request $request, ProductIntelligenceService $intelligence, Product $product): JsonResponse
    {
        $validated = $this->validateProduct($request);
        $image = $request->file('image');
        $analysisImage = $image ?: $product->image;
        $analysis = $intelligence->analyze(
            $validated['name'],
            $validated['description'] ?? null,
            $analysisImage,
            $image?->getClientOriginalName(),
            $product->id
        );

        $oldImage = $product->image;
        $product->name = $validated['name'];
        if (array_key_exists('description', $validated)) {
            $product->description = $validated['description'];
        }
        $product->slug = Product::generateUniqueSlug($validated['name'], $product->id);
        $submittedCategory = isset($validated['category'])
            ? ProductCategory::normalizeName((string) $validated['category'])
            : '';
        $hasSubmittedCategory = $submittedCategory !== '';
        $manualOverride = $request->has('manual_override')
            ? $request->boolean('manual_override')
            : ($hasSubmittedCategory || $product->manual_override);
        if ($hasSubmittedCategory) {
            $category = ProductCategory::findOrCreateByName($submittedCategory)->name;
        } else {
            $category = $manualOverride ? $product->category : $analysis['category'];
        }
        $submittedGroup = isset($validated['product_group']) ? trim((string) $validated['product_group']) : '';
        $defaultGroup = $category === $analysis['category']
            ? $analysis['product_group']
            : Product::defaultGroupForCategory($category);
        $group = $manualOverride
            ? ($submittedGroup !== '' ? $submittedGroup : ($product->product_group ?? $defaultGroup))
            : $analysis['product_group'];
        $product->category = $category;
        $product->normalized_term = $validated['normalized_term'] ?? $analysis['normalized_term'];
        $product->detected_language = $analysis['detected_language'];
        $product->product_group = $group;
        $product->search_keywords = $analysis['search_keywords'];
        $product->search_text = $this->buildSearchText($validated, $analysis, $category, $group);
        $product->ai_metadata = $analysis['ai_metadata'];
        $product->manual_override = $manualOverride;

        if ($request->hasFile('image')) {
            $product->image = $this->storeImage($request);
        }

        $product->save();

        if ($oldImage && $oldImage !== $product->image) {
            $this->deleteImage($oldImage);
        }

        if ($request->boolean('learn_terms')) {
            MultilingualLexicon::learnFromCorrection(
                $product->name,
                $product->category,
                $product->product_group,
                $product->normalized_term,
                $product->detected_language ?: 'custom'
            );
        }

        return response()->json(['data' => $this->present($product)]);
    }

    private function validateProduct(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'category' => ['nullable', 'string', 'max:100', 'not_regex:/^semua$/i'],
            'product_group' => ['nullable', 'string', 'max:100'],
            'normalized_term' => ['nullable', 'string', 'max:255'],
            'manual_override' => ['sometimes', 'boolean'],
            'learn_terms' => ['sometimes', 'boolean'],
        ]);
    }

    /**
     * @param  array<string, mixed>  $validated
     * @param  array<string, mixed>  $analysis
     */
    private function buildSearchText(array $validated, array $analysis, string $category, string $group): string
    {
        return MultilingualLexicon::normalizeText(implode(' ', array_filter([
            $validated['name'],
            $validated['description'] ?? '',
            $validated['normalized_term'] ?? $analysis['normalized_term'],
            $category,
            $group,
            ...$analysis['search_keywords'],
        ])));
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
        $meta = is_array($product->ai_metadata) ? $product->ai_metadata : [];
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
            'normalized_term' => $product->normalized_term,
            'detected_language' => $product->detected_language,
            'product_group' => $product->product_group,
            'search_keywords' => $product->search_keywords ?? [],
            'manual_override' => $product->manual_override,
            'analysis_source' => $meta['source'] ?? null,
            'confidence' => $meta['confidence'] ?? null,
            'needs_review' => (bool) ($meta['needs_review'] ?? false),
            'ai_provider' => $meta['ai_provider'] ?? null,
            'ai_confidence' => $meta['ai_confidence'] ?? null,
            'ai_reason' => $meta['ai_reason'] ?? null,
            'ai_cached' => (bool) ($meta['ai_cached'] ?? false),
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

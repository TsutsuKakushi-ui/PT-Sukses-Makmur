<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Support\MultilingualLexicon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    /**
     * List published products with search, category filter, and sorting.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Product::query()->published();

        if ($search = trim((string) $request->query('search', ''))) {
            $operator = $query->getConnection()->getDriverName() === 'pgsql' ? 'ilike' : 'like';
            $searchTerms = array_slice(MultilingualLexicon::expandSearchTerms($search), 0, 40);
            $query->where(function ($subQuery) use ($searchTerms, $operator): void {
                foreach ($searchTerms as $term) {
                    if (strlen($term) < 2) {
                        continue;
                    }

                    $pattern = '%'.$term.'%';
                    $subQuery->orWhere(function ($termQuery) use ($pattern, $operator): void {
                        $termQuery
                            ->where('name', $operator, $pattern)
                            ->orWhere('description', $operator, $pattern)
                            ->orWhere('category', $operator, $pattern)
                            ->orWhere('normalized_term', $operator, $pattern)
                            ->orWhere('product_group', $operator, $pattern)
                            ->orWhere('search_text', $operator, $pattern);
                    });
                }
            });
        }

        $category = trim((string) $request->query('category', ''));
        if ($category !== '' && strtolower($category) !== 'semua') {
            $query->where('category', $category);
        }

        $productGroup = trim((string) $request->query('product_group', ''));
        if ($productGroup !== '' && strtolower($productGroup) !== 'semua') {
            $query->where('product_group', $productGroup);
        }

        if ($request->boolean('featured')) {
            $query->featured();
        }

        if ($request->boolean('available')) {
            $query->where('is_available', true);
        }

        match ($request->query('sort', 'featured')) {
            'name_asc' => $query->orderBy('name', 'asc'),
            'newest' => $query->orderByDesc('created_at'),
            default => $query->orderByDesc('is_featured')->orderByDesc('created_at'),
        };

        $products = $query
            ->select([
                'id',
                'slug',
                'name',
                'description',
                'category',
                'normalized_term',
                'detected_language',
                'product_group',
                'search_keywords',
                'image',
                'unit',
                'min_order',
                'is_featured',
                'is_available',
                'is_published',
                'created_at',
                'updated_at',
            ])
            ->get();

        $categoryCounts = Product::query()
            ->published()
            ->selectRaw('category, COUNT(*) as total')
            ->groupBy('category')
            ->pluck('total', 'category');

        $groupCounts = Product::query()
            ->published()
            ->whereNotNull('product_group')
            ->selectRaw('product_group, COUNT(*) as total')
            ->groupBy('product_group')
            ->pluck('total', 'product_group');

        $categories = ProductCategory::orderedNames();
        foreach ($categoryCounts->keys() as $usedCategory) {
            $usedCategory = trim((string) $usedCategory);
            if ($usedCategory !== '' && ! in_array($usedCategory, $categories, true)) {
                $categories[] = $usedCategory;
            }
        }

        return response()->json([
            'data' => $products,
            'meta' => [
                'total' => $products->count(),
                'published_total' => Product::query()->published()->count(),
                'categories' => $categories,
                'category_counts' => $categoryCounts,
                'groups' => Product::GROUPS,
                'group_counts' => $groupCounts,
            ],
        ])->header('Cache-Control', 'no-store, private');
    }

    /**
     * Show a single published product by slug or ID.
     */
    public function show(string $identifier): JsonResponse
    {
        $product = Product::query()
            ->published()
            ->where(function ($query) use ($identifier): void {
                $query->where('slug', $identifier);
                if (ctype_digit($identifier)) {
                    $query->orWhere('id', (int) $identifier);
                }
            })
            ->firstOrFail([
                'id',
                'slug',
                'name',
                'description',
                'category',
                'normalized_term',
                'detected_language',
                'product_group',
                'search_keywords',
                'image',
                'unit',
                'min_order',
                'is_featured',
                'is_available',
                'is_published',
                'created_at',
                'updated_at',
            ]);

        return response()->json([
            'data' => $product,
        ]);
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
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
            $query->where(function ($subQuery) use ($search, $operator): void {
                $pattern = '%'.$search.'%';
                $subQuery
                    ->where('name', $operator, $pattern)
                    ->orWhere('description', $operator, $pattern)
                    ->orWhere('category', $operator, $pattern);
            });
        }

        $category = trim((string) $request->query('category', ''));
        if ($category !== '' && strtolower($category) !== 'semua') {
            $query->where('category', $category);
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

        return response()->json([
            'data' => $products,
            'meta' => [
                'total' => $products->count(),
                'published_total' => Product::query()->published()->count(),
                'categories' => Product::CATEGORIES,
                'category_counts' => $categoryCounts,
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

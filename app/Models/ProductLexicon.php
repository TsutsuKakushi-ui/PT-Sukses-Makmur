<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProductLexicon extends Model
{
    protected $fillable = [
        'term',
        'indonesian_meaning',
        'language',
        'category',
        'product_group',
        'synonyms',
        'weight',
        'usage_count',
        'is_system',
    ];

    protected function casts(): array
    {
        return [
            'synonyms' => 'array',
            'weight' => 'integer',
            'usage_count' => 'integer',
            'is_system' => 'boolean',
        ];
    }
}

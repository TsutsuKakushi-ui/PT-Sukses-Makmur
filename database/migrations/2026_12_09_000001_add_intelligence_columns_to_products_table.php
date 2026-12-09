<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->string('normalized_term')->nullable()->after('category');
            $table->string('detected_language', 32)->nullable()->after('normalized_term');
            $table->string('product_group', 100)->nullable()->index()->after('detected_language');
            $table->json('search_keywords')->nullable()->after('product_group');
            $table->text('search_text')->nullable()->after('search_keywords');
            $table->json('ai_metadata')->nullable()->after('search_text');
            $table->boolean('manual_override')->default(false)->after('ai_metadata');
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->dropColumn([
                'normalized_term',
                'detected_language',
                'product_group',
                'search_keywords',
                'search_text',
                'ai_metadata',
                'manual_override',
            ]);
        });
    }
};

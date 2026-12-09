<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_lexicons', function (Blueprint $table): void {
            $table->id();
            $table->string('term', 100)->unique();
            $table->string('indonesian_meaning', 150);
            $table->string('language', 32)->default('jv')->index();
            $table->string('category', 100)->index();
            $table->string('product_group', 100)->nullable();
            $table->json('synonyms')->nullable();
            $table->unsignedSmallInteger('weight')->default(10);
            $table->unsignedInteger('usage_count')->default(0);
            $table->boolean('is_system')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_lexicons');
    }
};

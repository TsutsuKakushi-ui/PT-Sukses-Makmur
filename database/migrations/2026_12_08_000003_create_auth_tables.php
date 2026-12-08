<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password')->nullable();
            $table->boolean('is_admin')->default(false)->index();
            $table->rememberToken();
            $table->timestamps();
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        $email = trim((string) env('DSM_ADMIN_EMAIL', 'admin@dsm.local'));
        $name = trim((string) env('DSM_ADMIN_USERNAME', 'Administrator'));
        $password = (string) env('DSM_ADMIN_PASSWORD', '');

        if ($email !== '' && $password !== '') {
            DB::table('users')->updateOrInsert(
                ['email' => $email],
                [
                    'name' => $name !== '' ? $name : 'Administrator',
                    'email_verified_at' => now(),
                    'password' => Hash::make($password),
                    'is_admin' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('users');
    }
};

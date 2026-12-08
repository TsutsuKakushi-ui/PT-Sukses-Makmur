<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

class CreateDsmAdmin extends Command
{
    protected $signature = 'dsm:admin
                            {--name= : Nama admin}
                            {--email= : Email admin}
                            {--password= : Password admin (opsional)}';

    protected $description = 'Buat atau perbarui akun admin DSM';

    public function handle(): int
    {
        $name = trim((string) ($this->option('name') ?: config('dsm.admin.name')));
        $email = trim((string) ($this->option('email') ?: config('dsm.admin.email')));
        $password = (string) ($this->option('password') ?: '');

        if ($name === '') {
            $name = 'Administrator';
        }

        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->error('Email admin tidak valid. Isi --email atau DSM_ADMIN_EMAIL di .env.');

            return self::FAILURE;
        }

        $generatedPassword = false;
        if ($password === '') {
            $password = Str::password(16);
            $generatedPassword = true;
        }

        User::query()->updateOrCreate(
            ['email' => $email],
            [
                'name' => $name,
                'password' => $password,
                'is_admin' => true,
                'email_verified_at' => now(),
            ]
        );

        $this->info("Akun admin {$email} siap digunakan.");

        if ($generatedPassword) {
            $this->line("Password baru: {$password}");
            $this->warn('Simpan password ini di tempat aman. Password hanya ditampilkan sekali.');
        }

        return self::SUCCESS;
    }
}

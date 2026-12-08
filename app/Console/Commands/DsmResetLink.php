<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;

class DsmResetLink extends Command
{
    protected $signature = 'dsm:reset-link
                            {email? : Email admin yang akan dibuatkan link reset}';

    protected $description = 'Buat link reset password admin (berguna saat SMTP belum aktif)';

    public function handle(): int
    {
        $email = $this->argument('email');

        if (! is_string($email) || trim($email) === '') {
            $email = $this->ask('Email admin');
        }

        $email = Str::lower(trim((string) $email));

        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->error('Email tidak valid.');

            return self::FAILURE;
        }

        $user = User::query()
            ->where('is_admin', true)
            ->whereRaw('lower(email) = ?', [$email])
            ->first();

        if (! $user) {
            $this->error('Email tidak terdaftar sebagai admin.');

            return self::FAILURE;
        }

        $token = Password::broker()->createToken($user);
        $minutes = (int) config('auth.passwords.users.expire', 60);

        $this->info("Link reset password (berlaku {$minutes} menit, sekali pakai):");
        $this->newLine();
        $this->line(route('password.reset', [
            'token' => $token,
            'email' => $user->email,
        ]));
        $this->newLine();
        $this->warn('Jangan bagikan link ini. Membuat link baru akan membatalkan token sebelumnya.');

        return self::SUCCESS;
    }
}

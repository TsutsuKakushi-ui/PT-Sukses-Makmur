<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;
use Throwable;

class DsmMailTest extends Command
{
    protected $signature = 'dsm:mail-test
                            {email? : Alamat tujuan tes (default: DSM_ADMIN_EMAIL)}';

    protected $description = 'Kirim email uji untuk memeriksa konfigurasi SMTP';

    public function handle(): int
    {
        $to = trim((string) ($this->argument('email') ?: config('dsm.admin.email')));

        if (! filter_var($to, FILTER_VALIDATE_EMAIL)) {
            $this->error('Alamat email tujuan tidak valid.');

            return self::FAILURE;
        }

        $mailer = config('mail.default');

        if ($mailer === 'log') {
            $this->warn('MAIL_MAILER masih "log", jadi email tidak benar-benar dikirim ke inbox.');
            $this->line('Isi konfigurasi SMTP di .env, lalu jalankan php artisan config:clear.');
        }

        try {
            Mail::raw(
                "Ini email uji dari panel admin DSM.\n\n"
                ."Jika Anda menerima email ini, konfigurasi pengiriman email sudah benar.\n"
                .'Waktu: '.now()->format('d M Y H:i:s'),
                function ($message) use ($to): void {
                    $message->to($to)->subject('Tes Email Admin DSM');
                }
            );
        } catch (Throwable $exception) {
            report($exception);

            $this->error('Email gagal dikirim: '.$exception->getMessage());
            $this->line('Periksa MAIL_HOST, MAIL_PORT, MAIL_SCHEME, MAIL_USERNAME, dan MAIL_PASSWORD di .env.');

            return self::FAILURE;
        }

        $this->info("Email uji diproses melalui mailer [{$mailer}] ke {$to}.");

        if ($mailer !== 'log') {
            $this->line('Periksa inbox, folder Spam, dan Promosi. Email bisa memerlukan beberapa saat.');
        }

        return self::SUCCESS;
    }
}

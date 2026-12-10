<?php

namespace App\Console\Commands;

use App\Support\Ai\AiKeyRotator;
use Illuminate\Console\Command;

class AiKeys extends Command
{
    protected $signature = 'ai:keys {--reset : Hapus cooldown semua key} {--provider= : Filter satu provider (gemini, groq, openrouter, ollama)}';

    protected $description = 'Lihat status key pool AI kategori dan reset cooldown jika perlu';

    public function handle(): int
    {
        $only = trim((string) $this->option('provider'));
        $providers = (array) config('ai.providers', []);
        $found = false;

        foreach ($providers as $provider => $config) {
            if ($only !== '' && $only !== $provider) {
                continue;
            }

            $found = true;
            $rotator = new AiKeyRotator((string) $provider, (array) $config);

            if ($this->option('reset')) {
                $rotator->reset();
                $this->info("Cooldown {$provider} direset.");
            }

            $status = $rotator->status();
            $this->newLine();
            $this->line("<fg=cyan;options=bold>{$status['label']}</> ({$provider}) ".($status['enabled'] ? 'aktif' : 'nonaktif'));

            if (! $status['enabled']) {
                $this->line('  Provider dinonaktifkan.');

                continue;
            }

            if ($status['keys'] === []) {
                $this->line('  Belum ada key. Isi GEMINI_API_KEYS/GROQ_API_KEYS/OPENROUTER_API_KEYS di .env atau file key.');
            } else {
                $this->table(
                    ['Key', 'Status', 'Cooldown', 'Gagal'],
                    array_map(static fn (array $key): array => [
                        $key['key'],
                        $key['available'] ? 'siap' : 'cooldown',
                        $key['cooldown_remaining'] > 0 ? $key['cooldown_remaining'].' detik' : '-',
                        (string) $key['failures'],
                    ], $status['keys'])
                );
            }

            if ($status['models'] !== []) {
                $this->line('  Model: '.implode(', ', array_map(
                    static fn (array $model): string => $model['model'].($model['available'] ? '' : ' (cooldown)'),
                    $status['models']
                )));
            }
        }

        if (! $found) {
            $this->warn('Provider tidak ditemukan.');

            return self::FAILURE;
        }

        return self::SUCCESS;
    }
}

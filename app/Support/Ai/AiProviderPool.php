<?php

namespace App\Support\Ai;

use Illuminate\Support\Facades\Log;
use Throwable;

class AiProviderPool
{
    public function __construct(private readonly AiProviderClient $client) {}

    /**
     * @return array{text: string, provider: string, model: string, attempts: int}|null
     */
    public function ask(string $system, string $user): ?array
    {
        try {
            return $this->askProviders($system, $user);
        } catch (Throwable $exception) {
            $this->logSkipped($exception);

            return null;
        }
    }

    /**
     * @return array{text: string, provider: string, model: string, attempts: int}|null
     */
    private function askProviders(string $system, string $user): ?array
    {
        if (! config('ai.enabled', false)) {
            return null;
        }

        $deadline = microtime(true) + max(1, (int) config('ai.total_timeout', 15));
        $maxAttempts = max(1, (int) config('ai.max_attempts_per_provider', 4));
        $order = (array) config('ai.provider_order', []);
        if ($order === []) {
            $order = array_keys((array) config('ai.providers', []));
        }

        foreach ($order as $provider) {
            $config = config('ai.providers.'.$provider);
            if (! is_array($config) || ! ($config['enabled'] ?? false)) {
                continue;
            }

            $rotator = new AiKeyRotator((string) $provider, $config);
            $keys = $rotator->orderedKeys();
            if ($keys === []) {
                continue;
            }

            $attempts = 0;
            foreach ($keys as $key) {
                // Hitung ulang tiap key agar model yang sudah 404/cooldown
                // tidak dicoba berulang dengan key berikutnya.
                $models = $rotator->availableModels();
                if ($models === []) {
                    break;
                }

                foreach ($models as $model) {
                    if ($attempts >= $maxAttempts) {
                        break 2;
                    }

                    if (microtime(true) >= ($deadline - 0.5)) {
                        return null;
                    }

                    $remaining = $deadline - microtime(true);
                    $timeout = max(1, min(
                        (int) config('ai.request_timeout', 8),
                        (int) floor($remaining)
                    ));

                    $attempts++;
                    $result = $this->client->request(
                        (string) $provider,
                        $config,
                        $key,
                        $model,
                        $system,
                        $user,
                        $timeout
                    );

                    if ($result['ok']) {
                        $rotator->markSuccess($key);
                        $rotator->advanceCursor();

                        return [
                            'text' => $result['text'],
                            'provider' => (string) $provider,
                            'model' => $model,
                            'attempts' => $attempts,
                        ];
                    }

                    $status = (int) $result['status'];
                    $this->logFailure((string) $provider, $model, $status, $result['error']);

                    if (in_array($status, [400, 404], true)) {
                        $rotator->markModelFailure($model, $status);

                        continue;
                    }

                    $rotator->markFailure($key, $status, $result['retry_after']);

                    // Key ini bermasalah; lanjut ke key berikutnya.
                    continue 2;
                }
            }
        }

        return null;
    }

    public function hasAnyProvider(): bool
    {
        try {
            foreach ((array) config('ai.providers', []) as $provider => $config) {
                if (! is_array($config) || ! ($config['enabled'] ?? false)) {
                    continue;
                }

                $rotator = new AiKeyRotator((string) $provider, $config);
                if ($rotator->keys() !== [] && $rotator->models() !== []) {
                    return true;
                }
            }
        } catch (Throwable $exception) {
            $this->logSkipped($exception);
        }

        return false;
    }

    private function logSkipped(Throwable $exception): void
    {
        if (! config('ai.log_failures', false)) {
            return;
        }

        Log::warning('AI kategori dilewati karena error internal.', [
            'error' => class_basename($exception).': '.mb_substr($exception->getMessage(), 0, 300),
        ]);
    }

    private function logFailure(string $provider, string $model, int $status, ?string $error): void
    {
        if (! config('ai.log_failures', false)) {
            return;
        }

        $error = (string) $error;
        $error = preg_replace('/([?&]key=)[^&\s]+/i', '$1***', $error) ?? $error;

        Log::warning('AI kategori gagal memakai provider.', [
            'provider' => $provider,
            'model' => $model,
            'status' => $status,
            'error' => mb_substr($error, 0, 300),
        ]);
    }
}

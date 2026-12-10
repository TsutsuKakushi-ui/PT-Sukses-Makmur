<?php

namespace App\Support\Ai;

use Illuminate\Support\Facades\Cache;

class AiKeyRotator
{
    /**
     * @param  array<string, mixed>  $config
     */
    public function __construct(
        private readonly string $provider,
        private readonly array $config
    ) {}

    /**
     * @return array<int, string>
     */
    public function keys(): array
    {
        $keys = $this->config['keys'] ?? [];
        if (! is_array($keys)) {
            $keys = [];
        }

        array_push($keys, ...$this->fileKeys());

        return array_values(array_unique(array_filter(array_map(
            static fn ($key): string => trim((string) $key),
            $keys
        ), static fn (string $key): bool => $key !== '')));
    }

    /**
     * @return array<int, string>
     */
    public function orderedKeys(): array
    {
        $keys = $this->keys();
        if ($keys === []) {
            return [];
        }

        $count = count($keys);
        $cursor = max(0, (int) Cache::get($this->cursorKey(), 0));
        $ordered = [];

        for ($offset = 0; $offset < $count; $offset++) {
            $key = $keys[($cursor + $offset) % $count];
            if (! $this->isCoolingDown($key)) {
                $ordered[] = $key;
            }
        }

        return $ordered;
    }

    /**
     * @return array<int, string>
     */
    public function models(): array
    {
        $models = $this->config['models'] ?? [];
        if (! is_array($models)) {
            return [];
        }

        return array_values(array_unique(array_filter(array_map(
            static fn ($model): string => trim((string) $model),
            $models
        ), static fn (string $model): bool => $model !== '')));
    }

    /**
     * @return array<int, string>
     */
    public function availableModels(): array
    {
        return array_values(array_filter(
            $this->models(),
            fn (string $model): bool => $this->isModelAvailable($model)
        ));
    }

    public function isCoolingDown(string $key): bool
    {
        $until = (int) Cache::get($this->cooldownKey($key), 0);

        return $until > now()->getTimestamp();
    }

    public function isModelAvailable(string $model): bool
    {
        $until = (int) Cache::get($this->modelCooldownKey($model), 0);

        return $until <= now()->getTimestamp();
    }

    public function markSuccess(string $key): void
    {
        Cache::forget($this->cooldownKey($key));
        Cache::forget($this->failureKey($key));
    }

    public function markFailure(string $key, int $status, ?int $retryAfter = null): void
    {
        $cooldowns = (array) config('ai.cooldowns', []);

        $seconds = match (true) {
            $status === 429 => max(30, $retryAfter ?: (int) ($cooldowns['quota'] ?? 300)),
            in_array($status, [401, 403], true) => (int) ($cooldowns['auth'] ?? 86400),
            $status === 0 || $status >= 500 => (int) ($cooldowns['network'] ?? 60),
            default => 300,
        };

        $seconds = max(30, min(86400, $seconds));
        Cache::put($this->cooldownKey($key), now()->addSeconds($seconds)->getTimestamp(), $seconds);

        $failures = (int) Cache::get($this->failureKey($key), 0) + 1;
        Cache::put($this->failureKey($key), $failures, now()->addDay());
    }

    public function markModelFailure(string $model, int $status): void
    {
        $cooldowns = (array) config('ai.cooldowns', []);
        $seconds = max(60, (int) ($cooldowns['model'] ?? 3600));

        Cache::put($this->modelCooldownKey($model), now()->addSeconds($seconds)->getTimestamp(), $seconds);
    }

    public function advanceCursor(): void
    {
        $cursor = (int) Cache::get($this->cursorKey(), 0);
        Cache::put($this->cursorKey(), $cursor + 1, now()->addYear());
    }

    public function reset(): void
    {
        foreach ($this->keys() as $key) {
            Cache::forget($this->cooldownKey($key));
            Cache::forget($this->failureKey($key));
        }

        foreach ($this->models() as $model) {
            Cache::forget($this->modelCooldownKey($model));
        }

        Cache::forget($this->cursorKey());
    }

    /**
     * @return array<string, mixed>
     */
    public function status(): array
    {
        $keys = [];
        foreach ($this->keys() as $key) {
            $until = (int) Cache::get($this->cooldownKey($key), 0);
            $keys[] = [
                'key' => $this->maskKey($key),
                'available' => $until <= now()->getTimestamp(),
                'cooldown_until' => $until > now()->getTimestamp() ? $until : null,
                'cooldown_remaining' => max(0, $until - now()->getTimestamp()),
                'failures' => (int) Cache::get($this->failureKey($key), 0),
            ];
        }

        $models = [];
        foreach ($this->models() as $model) {
            $until = (int) Cache::get($this->modelCooldownKey($model), 0);
            $models[] = [
                'model' => $model,
                'available' => $until <= now()->getTimestamp(),
                'cooldown_until' => $until > now()->getTimestamp() ? $until : null,
                'cooldown_remaining' => max(0, $until - now()->getTimestamp()),
            ];
        }

        return [
            'provider' => $this->provider,
            'label' => (string) ($this->config['label'] ?? ucfirst($this->provider)),
            'enabled' => (bool) ($this->config['enabled'] ?? true),
            'keys' => $keys,
            'models' => $models,
            'cursor' => (int) Cache::get($this->cursorKey(), 0),
        ];
    }

    /**
     * @return array<int, string>
     */
    private function fileKeys(): array
    {
        $path = $this->config['key_file'] ?? null;
        if (! is_string($path) || trim($path) === '') {
            return [];
        }

        $path = trim($path);
        if (! is_file($path)) {
            $path = base_path($path);
        }

        if (! is_file($path) || ! is_readable($path)) {
            return [];
        }

        $contents = @file_get_contents($path);
        if ($contents === false || trim($contents) === '') {
            return [];
        }

        $decoded = json_decode($contents, true);
        if (is_array($decoded)) {
            $keys = [];
            foreach ($decoded as $item) {
                if (is_string($item)) {
                    $keys[] = $item;
                } elseif (is_array($item)) {
                    $keys[] = (string) ($item['key'] ?? $item['api_key'] ?? '');
                }
            }

            return array_values(array_filter(array_map('trim', $keys), static fn (string $key): bool => $key !== ''));
        }

        $lines = preg_split('/\R/', $contents) ?: [];
        $keys = [];
        foreach ($lines as $line) {
            $line = trim($line);
            if ($line === '' || str_starts_with($line, '#')) {
                continue;
            }

            $keys[] = $line;
        }

        return $keys;
    }

    private function maskKey(string $key): string
    {
        $length = strlen($key);
        if ($length <= 8) {
            return str_repeat('•', max(4, $length));
        }

        return substr($key, 0, 4).str_repeat('•', 8).substr($key, -4);
    }

    private function cooldownKey(string $key): string
    {
        return 'ai:key:cooldown:'.$this->provider.':'.$this->keyHash($key);
    }

    private function failureKey(string $key): string
    {
        return 'ai:key:failures:'.$this->provider.':'.$this->keyHash($key);
    }

    private function modelCooldownKey(string $model): string
    {
        return 'ai:model:cooldown:'.$this->provider.':'.sha1($model);
    }

    private function cursorKey(): string
    {
        return 'ai:key:cursor:'.$this->provider;
    }

    private function keyHash(string $key): string
    {
        return hash('sha256', $key);
    }
}

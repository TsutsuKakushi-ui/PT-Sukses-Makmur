<?php

$keys = static function (string $envName, string $fallback = ''): array {
    $value = env($envName);

    // env() mengembalikan string kosong jika variabel ada tapi tidak diisi.
    // Dalam kondisi itu fallback (mis. GEMINI_API_KEY lama) tetap dipakai.
    if ($value === null || $value === '') {
        $value = $fallback;
    }

    if (is_string($value) && str_starts_with(trim($value), '[')) {
        $decoded = json_decode($value, true);
        $items = is_array($decoded) ? $decoded : [];
    } elseif (is_array($value)) {
        $items = $value;
    } else {
        $items = explode(',', (string) $value);
    }

    return array_values(array_unique(array_filter(array_map(
        static fn ($key): string => trim((string) $key),
        $items
    ), static fn (string $key): bool => $key !== '')));
};

$models = static function (string $envName, string $default): array {
    $items = explode(',', (string) env($envName, $default));

    return array_values(array_filter(array_map('trim', $items), static fn (string $model): bool => $model !== ''));
};

return [
    /*
    |--------------------------------------------------------------------------
    | AI kategori produk
    |--------------------------------------------------------------------------
    |
    | AI dipakai hanya sebagai pendapat kedua saat hasil lokal ragu. Semua
    | kegagalan provider akan diabaikan dan hasil lokal tetap dikembalikan.
    |
    */
    'enabled' => (bool) env('AI_CATEGORY_ENABLED', false),
    'fallback_confidence' => (float) env('AI_FALLBACK_CONFIDENCE', 0.72),
    'review_confidence' => (float) env('AI_REVIEW_CONFIDENCE', 0.70),
    'review_margin' => (float) env('AI_REVIEW_MARGIN', 0.12),
    'override_confidence' => (float) env('AI_OVERRIDE_CONFIDENCE', 0.55),
    'request_timeout' => (int) env('AI_REQUEST_TIMEOUT', 8),
    'total_timeout' => (int) env('AI_TOTAL_TIMEOUT', 15),
    'max_attempts_per_provider' => (int) env('AI_MAX_ATTEMPTS_PER_PROVIDER', 4),
    'cache_ttl' => (int) env('AI_CACHE_TTL', 2592000),
    'prompt_version' => (string) env('AI_PROMPT_VERSION', '2026-12-10-v2'),
    'provider_order' => array_values(array_filter(array_map('trim', explode(
        ',',
        (string) env('AI_PROVIDER_ORDER', 'gemini,groq,openrouter,ollama')
    )))),
    'cooldowns' => [
        'quota' => (int) env('AI_QUOTA_COOLDOWN', 300),
        'auth' => (int) env('AI_AUTH_COOLDOWN', 86400),
        'network' => (int) env('AI_NETWORK_COOLDOWN', 60),
        'model' => (int) env('AI_MODEL_COOLDOWN', 3600),
    ],
    'log_failures' => (bool) env('AI_LOG_FAILURES', false),
    'providers' => [
        'gemini' => [
            'enabled' => (bool) env('GEMINI_ENABLED', true),
            'label' => 'Gemini',
            'keys' => $keys('GEMINI_API_KEYS', (string) env('GEMINI_API_KEY', '')),
            'key_file' => env('GEMINI_KEYS_FILE'),
            'models' => $models('GEMINI_MODELS', 'gemini-flash-lite-latest,gemini-3.5-flash-lite,gemini-3.1-flash-lite'),
            'base_url' => rtrim((string) env('GEMINI_BASE_URL', 'https://generativelanguage.googleapis.com/v1beta'), '/'),
        ],
        'groq' => [
            'enabled' => (bool) env('GROQ_ENABLED', true),
            'label' => 'Groq',
            'keys' => $keys('GROQ_API_KEYS', (string) env('GROQ_API_KEY', '')),
            'key_file' => env('GROQ_KEYS_FILE'),
            'models' => $models('GROQ_MODELS', 'openai/gpt-oss-20b,llama-3.1-8b-instant'),
            'base_url' => rtrim((string) env('GROQ_BASE_URL', 'https://api.groq.com/openai/v1'), '/'),
        ],
        'openrouter' => [
            'enabled' => (bool) env('OPENROUTER_ENABLED', true),
            'label' => 'OpenRouter',
            'keys' => $keys('OPENROUTER_API_KEYS', (string) env('OPENROUTER_API_KEY', '')),
            'key_file' => env('OPENROUTER_KEYS_FILE'),
            'models' => $models('OPENROUTER_MODELS', 'openrouter/free'),
            'base_url' => rtrim((string) env('OPENROUTER_BASE_URL', 'https://openrouter.ai/api/v1'), '/'),
            'site_url' => (string) env('OPENROUTER_SITE_URL', env('APP_URL', 'http://localhost')),
            'site_name' => (string) env('OPENROUTER_SITE_NAME', env('APP_NAME', 'DSM')),
        ],
        'ollama' => [
            'enabled' => (bool) env('OLLAMA_ENABLED', false),
            'label' => 'Ollama',
            'keys' => ['local'],
            'key_file' => null,
            'models' => $models('OLLAMA_MODELS', 'qwen2.5:3b-instruct'),
            'base_url' => rtrim((string) env('OLLAMA_BASE_URL', 'http://127.0.0.1:11434'), '/'),
        ],
    ],
];

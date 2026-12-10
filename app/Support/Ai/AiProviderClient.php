<?php

namespace App\Support\Ai;

use Illuminate\Support\Facades\Http;
use Throwable;

class AiProviderClient
{
    /**
     * @param  array<string, mixed>  $config
     * @return array{ok: bool, status: int, text: string, retry_after: ?int, error: ?string}
     */
    public function request(
        string $provider,
        array $config,
        string $key,
        string $model,
        string $system,
        string $user,
        int $timeout
    ): array {
        try {
            [$url, $payload, $headers] = $this->buildRequest($provider, $config, $key, $model, $system, $user);

            $response = Http::connectTimeout(max(1, min(5, $timeout)))
                ->timeout(max(1, $timeout))
                ->withHeaders($headers)
                ->asJson()
                ->post($url, $payload);

            if (! $response->successful()) {
                return [
                    'ok' => false,
                    'status' => $response->status(),
                    'text' => '',
                    'retry_after' => $this->retryAfter($response->header('Retry-After')),
                    'error' => $this->errorMessage($response->json(), $response->body()),
                ];
            }

            $text = $this->extractText($provider, (array) $response->json());
            if ($text === '') {
                return [
                    'ok' => false,
                    'status' => $response->status(),
                    'text' => '',
                    'retry_after' => null,
                    'error' => 'Respons AI kosong.',
                ];
            }

            return [
                'ok' => true,
                'status' => $response->status(),
                'text' => $text,
                'retry_after' => null,
                'error' => null,
            ];
        } catch (Throwable $exception) {
            return [
                'ok' => false,
                'status' => 0,
                'text' => '',
                'retry_after' => null,
                'error' => class_basename($exception).': '.$exception->getMessage(),
            ];
        }
    }

    /**
     * @param  array<string, mixed>  $config
     * @return array{0: string, 1: array<string, mixed>, 2: array<string, string>}
     */
    private function buildRequest(
        string $provider,
        array $config,
        string $key,
        string $model,
        string $system,
        string $user
    ): array {
        $baseUrl = rtrim((string) ($config['base_url'] ?? ''), '/');

        if ($provider === 'gemini') {
            $url = $baseUrl.'/models/'.rawurlencode($model).':generateContent?key='.urlencode($key);

            return [
                $url,
                [
                    'systemInstruction' => [
                        'parts' => [['text' => $system]],
                    ],
                    'contents' => [
                        ['role' => 'user', 'parts' => [['text' => $user]]],
                    ],
                    'generationConfig' => [
                        'temperature' => 0,
                        'maxOutputTokens' => 512,
                        'responseMimeType' => 'application/json',
                    ],
                ],
                ['Accept' => 'application/json'],
            ];
        }

        if ($provider === 'ollama') {
            return [
                $baseUrl.'/api/chat',
                [
                    'model' => $model,
                    'messages' => [
                        ['role' => 'system', 'content' => $system],
                        ['role' => 'user', 'content' => $user],
                    ],
                    'stream' => false,
                    'format' => 'json',
                    'options' => [
                        'temperature' => 0,
                        'num_predict' => 512,
                    ],
                ],
                ['Accept' => 'application/json'],
            ];
        }

        $headers = [
            'Accept' => 'application/json',
            'Authorization' => 'Bearer '.$key,
        ];

        if ($provider === 'openrouter') {
            $headers['HTTP-Referer'] = (string) ($config['site_url'] ?? config('app.url'));
            $headers['X-Title'] = (string) ($config['site_name'] ?? config('app.name'));
        }

        return [
            $baseUrl.'/chat/completions',
            [
                'model' => $model,
                'messages' => [
                    ['role' => 'system', 'content' => $system],
                    ['role' => 'user', 'content' => $user],
                ],
                'temperature' => 0,
                'max_tokens' => 512,
                'stream' => false,
            ],
            $headers,
        ];
    }

    /**
     * @param  array<string, mixed>  $json
     */
    private function extractText(string $provider, array $json): string
    {
        if ($provider === 'gemini') {
            $parts = $json['candidates'][0]['content']['parts'] ?? [];
            $text = '';
            foreach ((array) $parts as $part) {
                if (is_array($part) && isset($part['text'])) {
                    $text .= (string) $part['text'];
                }
            }

            return trim($text);
        }

        if ($provider === 'ollama') {
            return trim((string) ($json['message']['content'] ?? $json['response'] ?? ''));
        }

        $content = $json['choices'][0]['message']['content'] ?? '';
        if (is_string($content)) {
            return trim($content);
        }

        if (is_array($content)) {
            $text = '';
            foreach ($content as $part) {
                if (is_string($part)) {
                    $text .= $part;
                } elseif (is_array($part)) {
                    $text .= (string) ($part['text'] ?? $part['content'] ?? '');
                }
            }

            return trim($text);
        }

        return '';
    }

    private function retryAfter(mixed $value): ?int
    {
        if ($value === null || $value === '') {
            return null;
        }

        if (is_numeric($value)) {
            return max(1, (int) $value);
        }

        $timestamp = strtotime((string) $value);

        return $timestamp !== false ? max(1, $timestamp - now()->getTimestamp()) : null;
    }

    private function errorMessage(mixed $json, string $body): string
    {
        if (is_array($json)) {
            $message = $json['error']['message'] ?? $json['message'] ?? null;
            if (is_string($message) && trim($message) !== '') {
                return mb_substr(trim($message), 0, 300);
            }
        }

        return $body !== '' ? 'HTTP error tanpa pesan.' : 'HTTP error.';
    }
}

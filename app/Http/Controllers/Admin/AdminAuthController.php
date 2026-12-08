<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Throwable;

class AdminAuthController extends Controller
{
    public function session(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'authenticated' => $user?->is_admin === true,
            'email' => $user?->is_admin ? $user->email : null,
        ])->header('Cache-Control', 'no-store, private');
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'login' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string', 'max:255'],
        ]);

        $login = trim($validated['login']);

        $user = User::query()
            ->where('is_admin', true)
            ->where(function ($query) use ($login): void {
                $query->where('email', $login)->orWhere('name', $login);
            })
            ->first();

        if (! $user || ! is_string($user->password) || ! Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'message' => 'Email/username atau password tidak sesuai.',
            ], 422);
        }

        Auth::login($user);
        $request->session()->regenerate();

        return response()->json(['authenticated' => true]);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255'],
        ]);

        $email = Str::lower(trim($validated['email']));

        // Email tidak case-sensitive: admin boleh menulis Admin@Domain.com.
        $user = User::query()
            ->where('is_admin', true)
            ->whereRaw('lower(email) = ?', [$email])
            ->first();

        if ($user) {
            try {
                Password::sendResetLink(['email' => $user->email]);
            } catch (Throwable $exception) {
                // Kegagalan SMTP tetap dicatat, tetapi respons ke pengguna
                // dibuat sama agar keberadaan akun admin tidak bisa ditebak.
                report($exception);
            }
        }

        $logMode = config('mail.default') === 'log';

        return response()->json([
            'message' => 'Jika alamat tersebut terdaftar sebagai admin, link reset password sudah diproses.',
            'email' => $email,
            'delivery' => $logMode ? 'log' : 'mail',
            'mail_from' => config('mail.from.address'),
            'expires_in_minutes' => (int) config('auth.passwords.users.expire', 60),
            'resend_after_seconds' => 60,
            // Link reset tidak pernah dikirim ke browser. Perintah terminal hanya
            // ditampilkan di lingkungan lokal, tidak pernah di produksi.
            'dev_reset_command' => $logMode && app()->isLocal() ? 'php artisan dsm:reset-link' : null,
        ]);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'min:8', 'max:255', 'confirmed'],
        ]);

        $isAdmin = User::query()
            ->where('email', $validated['email'])
            ->where('is_admin', true)
            ->exists();

        if (! $isAdmin) {
            return response()->json([
                'message' => 'Link reset password tidak valid atau sudah kedaluwarsa.',
            ], 422);
        }

        $status = Password::reset($validated, function (User $user, string $password): void {
            $user->forceFill([
                'password' => $password,
                'remember_token' => Str::random(60),
            ])->save();

            event(new PasswordReset($user));
        });

        if ($status === Password::PASSWORD_RESET) {
            return response()->json([
                'message' => 'Password berhasil diubah. Silakan masuk dengan password baru.',
            ]);
        }

        $message = match ($status) {
            Password::INVALID_TOKEN => 'Link reset password tidak valid atau sudah kedaluwarsa.',
            Password::INVALID_USER => 'Email tidak terdaftar sebagai admin.',
            Password::RESET_THROTTLED => 'Terlalu banyak permintaan. Coba lagi beberapa saat lagi.',
            default => 'Password gagal diubah. Silakan minta link reset baru.',
        };

        return response()->json(['message' => $message], 422);
    }

    public function changePassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string', 'min:8', 'max:255', 'confirmed', 'different:current_password'],
        ]);

        /** @var User $user */
        $user = $request->user();

        if (! is_string($user->password) || ! Hash::check($validated['current_password'], $user->password)) {
            return response()->json([
                'message' => 'Password saat ini tidak sesuai.',
                'errors' => ['current_password' => ['Password saat ini tidak sesuai.']],
            ], 422);
        }

        $user->forceFill([
            'password' => $validated['password'],
            'remember_token' => Str::random(60),
        ])->save();

        $request->session()->regenerate();

        return response()->json(['message' => 'Password berhasil diubah.']);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['authenticated' => false]);
    }
}

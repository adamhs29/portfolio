<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\EmailVerifiedMail;
use App\Mail\NewDeviceLoginMail;
use App\Mail\PasswordChangedMail;
use App\Mail\ResetPasswordMail;
use App\Mail\VerifyEmailMail;
use App\Models\User;
use App\Rules\TurnstileRule;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use App\Mail\AccountLockedMail;
use App\Mail\AccountPermanentlyLockedMail;
use App\Models\LoginAttempt;
use Illuminate\Support\Facades\Log;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name'             => 'required|string|max:255',
            'email'            => 'required|email|unique:users',
            'password'         => [
                'required',
                'confirmed',
                Password::min(8)->letters()->mixedCase()->numbers()->symbols(),
            ],
            'turnstile_token'  => ['required', new TurnstileRule()],
        ]);

        $verificationToken = Str::random(32);

        $user = User::create([
            'name'                       => $validated['name'],
            'email'                      => $validated['email'],
            'password'                   => Hash::make($validated['password']),
            'email_verification_token'   => $verificationToken,
        ]);

        $verifyUrl = env('APP_URL_FRONTEND') . '/verify-email?token=' . $verificationToken;

        Mail::to($user->email)->send(new VerifyEmailMail($verifyUrl, $user->name));

        return response()->json([
            'message' => 'Registration successful! Please check your email to verify your account before logging in.',
        ], 201);
    }

    public function verifyEmail(Request $request)
    {
        $validated = $request->validate([
            'token' => 'required|string',
        ]);

        $user = User::where('email_verification_token', $validated['token'])->first();

        if (!$user) {
            return response()->json([
                'message' => 'Invalid verification token.',
            ], 422);
        }

        $user->update([
            'email_verified_at'         => now(),
            'email_verification_token'  => null,
        ]);

        // Kirim notifikasi email berhasil verifikasi
        Mail::to($user->email)->send(new EmailVerifiedMail($user->name));

        return response()->json([
            'message' => 'Email verified successfully! You can now log in.',
        ]);
    }

    public function resendVerification(Request $request)
    {
        $validated = $request->validate([
            'email'            => 'required|email',
            'turnstile_token'  => ['required', new TurnstileRule()],
        ]);

        $genericMessage = 'If this email is registered and not yet verified, we have sent a new verification link.';

        $user = User::where('email', $validated['email'])->first();

        if (!$user) {
            Log::info('Resend skipped: user not found - ' . $validated['email']);
            return response()->json(['message' => $genericMessage]);
        }

        if ($user->email_verified_at) {
            Log::info('Resend skipped: already verified - ' . $user->email);
            return response()->json(['message' => $genericMessage]);
        }

        if ($user->last_verification_sent_at && $user->last_verification_sent_at->addSeconds(60)->isFuture()) {
            Log::info('Resend skipped: cooldown active - ' . $user->email . ' | last sent: ' . $user->last_verification_sent_at);
            return response()->json(['message' => $genericMessage]);
        }

        $verificationToken = Str::random(32);
        $user->update([
            'email_verification_token'   => $verificationToken,
            'last_verification_sent_at'  => now(),
        ]);

        $verifyUrl = env('APP_URL_FRONTEND') . '/verify-email?token=' . $verificationToken;
        Mail::to($user->email)->send(new VerifyEmailMail($verifyUrl, $user->name));

        Log::info('Resend SUCCESS: email actually sent to - ' . $user->email);

        return response()->json(['message' => $genericMessage]);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        $email = $request->input('email');
        $ip = $request->ip();
        $userAgent = $request->userAgent() ?? 'Unknown';

        $user = User::where('email', $email)->first();

        // 👇 Akun tidak ditemukan — tetap log sebagai failed, tapi jangan bocorkan info "email tidak ada"
        if (!$user) {
            LoginAttempt::create([
                'email'      => $email,
                'ip_address' => $ip,
                'user_agent' => $userAgent,
                'status'     => 'failed',
            ]);

            throw ValidationException::withMessages([
                'email' => ['Invalid email or password.'],
            ]);
        }

        // 👇 Cek permanent lock dulu — berlaku untuk SIAPAPUN, device/IP apapun
        if ($user->is_permanently_locked) {
            LoginAttempt::create([
                'email'      => $email,
                'ip_address' => $ip,
                'user_agent' => $userAgent,
                'status'     => 'failed',
            ]);

            return response()->json([
                'message' => 'This account has been suspended due to repeated failed login attempts. Please check your email to reactivate.',
                'permanently_locked' => true,
            ], 423);
        }

        // 👇 Cek temporary lock — berlaku untuk SIAPAPUN yang coba, benar atau salah password
        if ($user->locked_until && now()->isBefore($user->locked_until)) {
            LoginAttempt::create([
                'email'      => $email,
                'ip_address' => $ip,
                'user_agent' => $userAgent,
                'status'     => 'failed',
            ]);

            return response()->json([
                'message'      => 'Too many failed attempts. Account temporarily locked.',
                'locked_until' => $user->locked_until->toIso8601String(),
            ], 423);
        }

        // 👇 Coba autentikasi
        if (!Auth::attempt($request->only('email', 'password'))) {
            LoginAttempt::create([
                'email'      => $email,
                'ip_address' => $ip,
                'user_agent' => $userAgent,
                'status'     => 'failed',
            ]);

            $user->increment('failed_login_attempts');
            $user->refresh();

            if ($user->failed_login_attempts >= 5) {
                if ($user->lockout_cycle >= 1) {
                    // 👇 Sudah pernah kena lockout sebelumnya, dan gagal 5x lagi -> PERMANENT FREEZE
                    $unlockToken = Str::random(32);

                    $user->update([
                        'is_permanently_locked'  => true,
                        'unlock_token'           => $unlockToken,
                        'failed_login_attempts'  => 0,
                        'locked_until'           => null,
                    ]);

                    $unlockUrl = env('APP_URL_FRONTEND') . '/unlock-account?token=' . $unlockToken;
                    Mail::to($user->email)->send(new AccountPermanentlyLockedMail($user->name, $unlockUrl));

                    return response()->json([
                        'message' => 'This account has been suspended due to repeated failed login attempts. Please check your email to reactivate.',
                        'permanently_locked' => true,
                    ], 423);
                }

                // 👇 Lockout sementara 15 menit (cycle pertama)
                $lockUntil = now()->addMinutes(15);

                $user->update([
                    'locked_until'           => $lockUntil,
                    'lockout_cycle'          => $user->lockout_cycle + 1,
                    'failed_login_attempts'  => 0,
                ]);

                Mail::to($user->email)->send(new AccountLockedMail(
                    $user->name,
                    $ip,
                    $userAgent,
                    $lockUntil->format('d M Y, H:i') . ' UTC'
                ));

                return response()->json([
                    'message'      => 'Too many failed attempts. Account temporarily locked.',
                    'locked_until' => $lockUntil->toIso8601String(),
                ], 423);
            }

            throw ValidationException::withMessages([
                'email' => ['Invalid email or password.'],
            ]);
        }

        $user = $request->user();

        if (!$user->email_verified_at) {
            Auth::logout();

            return response()->json([
                'message' => 'Your email address has not been verified. Please check your inbox.',
            ], 403);
        }

        // 👇 Login sukses -> reset semua counter lockout
        $isNewDevice = $user->last_login_ip !== $ip
            || $user->last_login_user_agent !== $userAgent;

        if ($isNewDevice && $user->last_login_ip !== null) {
            Mail::to($user->email)->send(new NewDeviceLoginMail(
                $user->name,
                $ip,
                $userAgent,
                now()->format('d M Y, H:i') . ' UTC'
            ));
        }

        $user->update([
            'last_login_ip'         => $ip,
            'last_login_user_agent' => $userAgent,
            'failed_login_attempts' => 0,
            'lockout_cycle'         => 0, // login sukses -> reset siklus lockout dari awal
        ]);

        LoginAttempt::create([
            'email'      => $email,
            'ip_address' => $ip,
            'user_agent' => $userAgent,
            'status'     => 'success',
        ]);

        $token = $user->createToken('template')->plainTextToken;

        return response()->json([
            'user'  => $user,
            'token' => $token,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logged out successfully.',
        ]);
    }

    public function logoutAll(Request $request)
    {
        $request->user()->tokens()->delete();

        return response()->json([
            'message' => 'Logged out from all devices successfully.',
        ]);
    }

    public function unlockAccount(Request $request)
    {
        $validated = $request->validate([
            'token'    => 'required|string',
            'password' => [
                'required',
                'confirmed',
                Password::min(8)->letters()->mixedCase()->numbers()->symbols(),
            ],
        ]);

        $user = User::where('unlock_token', $validated['token'])
            ->where('is_permanently_locked', true)
            ->first();

        if (!$user) {
            return response()->json([
                'message' => 'Invalid or expired unlock token.',
            ], 422);
        }

        $user->update([
            'password'               => Hash::make($validated['password']),
            'is_permanently_locked'  => false,
            'unlock_token'           => null,
            'failed_login_attempts'  => 0,
            'lockout_cycle'          => 0,
            'locked_until'           => null,
        ]);

        // Revoke semua token lama untuk keamanan
        $user->tokens()->delete();

        return response()->json([
            'message' => 'Account reactivated successfully. You can now log in with your new password.',
        ]);
    }

    public function me(Request $request)
    {
        return response()->json($request->user());
    }

    public function forgotPassword(Request $request)
    {
        $validated = $request->validate([
            'email'            => 'required|email|exists:users',
            'turnstile_token'  => ['required', new TurnstileRule()],
        ]);

        $user = User::where('email', $validated['email'])->first();

        $resetToken = Str::random(32);
        $user->update([
            'reset_token'              => $resetToken,
            'reset_token_expires_at'   => now()->addHour(),
        ]);

        $resetUrl = env('APP_URL_FRONTEND') . '/reset-password?token=' . $resetToken;

        Mail::to($user->email)->send(new ResetPasswordMail($resetUrl, $user->name));

        return response()->json([
            'message' => 'A password reset email has been sent.',
        ]);
    }

    public function verifyResetToken(Request $request)
    {
        $validated = $request->validate([
            'token' => 'required|string',
        ]);

        $user = User::where('reset_token', $validated['token'])->first();

        if (!$user || now()->isAfter($user->reset_token_expires_at)) {
            // 👇 Token expired, hapus segera dari DB (tidak nunggu di-overwrite)
            if ($user) {
                $user->update([
                    'reset_token'             => null,
                    'reset_token_expires_at'  => null,
                ]);
            }

            return response()->json([
                'message' => 'The reset token is invalid or has expired.',
            ], 422);
        }

        return response()->json([
            'message' => 'Token is valid.',
            'email'   => $user->email,
        ]);
    }

    public function resetPassword(Request $request)
    {
        $validated = $request->validate([
            'token'    => 'required|string',
            'password' => [
                'required',
                'confirmed',
                Password::min(8)->letters()->mixedCase()->numbers()->symbols(),
            ],
        ]);

        $user = User::where('reset_token', $validated['token'])->first();

        if (!$user || now()->isAfter($user->reset_token_expires_at)) {
            if ($user) {
                $user->update([
                    'reset_token'             => null,
                    'reset_token_expires_at'  => null,
                ]);
            }

            return response()->json([
                'message' => 'The reset token is invalid or has expired.',
            ], 422);
        }

        // 👇 Cegah password baru sama dengan password lama
        if (Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'message' => 'New password must be different from the old password.',
            ], 422);
        }

        $user->update([
            'password'                  => Hash::make($validated['password']),
            'reset_token'               => null,
            'reset_token_expires_at'    => null,
        ]);

        // 👇 Revoke semua token lama setelah reset password (paksa logout semua device)
        $user->tokens()->delete();

        // 👇 Kirim notifikasi password berhasil diubah
        Mail::to($user->email)->send(new PasswordChangedMail(
            $user->name,
            now()->format('d M Y, H:i') . ' UTC'
        ));

        return response()->json([
            'message' => 'Your password has been reset successfully.',
        ]);
    }

    public function changePassword(Request $request)
    {
        $validated = $request->validate([
            'current_password' => 'required|string',
            'password'         => [
                'required',
                'confirmed',
                Password::min(8)->letters()->mixedCase()->numbers()->symbols(),
            ],
        ]);

        $user = $request->user();

        // Cek current password
        if (!Hash::check($validated['current_password'], $user->password)) {
            return response()->json([
                'message' => 'Current password is incorrect.',
                'errors'  => [
                    'current_password' => ['The current password you entered is incorrect.'],
                ],
            ], 422);
        }

        // Password baru tidak boleh sama dengan yang lama
        if (Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'message' => 'New password must be different from the current password.',
                'errors'  => [
                    'password' => ['New password must be different from the current password.'],
                ],
            ], 422);
        }

        $user->update([
            'password' => Hash::make($validated['password']),
        ]);

        // Revoke semua token lain kecuali yang sedang dipakai
        $user->tokens()->where('id', '!=', $request->user()->currentAccessToken()->id)->delete();

        // Kirim notifikasi email
        Mail::to($user->email)->send(new PasswordChangedMail(
            $user->name,
            now()->format('d M Y, H:i') . ' UTC'
        ));

        return response()->json([
            'message' => 'Password changed successfully.',
        ]);
    }
}
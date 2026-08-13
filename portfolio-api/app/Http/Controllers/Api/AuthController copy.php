<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\ResetPasswordMail;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    // Generate captcha dengan hash
    public function generateCaptcha()
    {
        $num1 = rand(1, 20);
        $num2 = rand(1, 20);
        $operators = ['+', '-', '*'];
        $operator = $operators[array_rand($operators)];

        $answer = match($operator) {
            '+' => $num1 + $num2,
            '-' => $num1 - $num2,
            '*' => $num1 * $num2,
        };

        // Hash answer + create token
        $hash = Hash::make((string)$answer);

        return response()->json([
            'captcha_question' => "{$num1} {$operator} {$num2} = ?",
            'captcha_hash' => $hash, // Kirim hash ke frontend
        ]);
    }

    public function register(Request $request)
    {
        $validated = $request->validate([
            'name'              => 'required|string|max:255',
            'email'             => 'required|email|unique:users',
            'password'          => 'required|min:8|confirmed',
            'captcha_answer'    => 'required|integer',
            'captcha_hash'      => 'required|string', // Hash dari frontend
        ]);

        // Verify captcha dengan Hash::check
        if (!Hash::check((string)$validated['captcha_answer'], $validated['captcha_hash'])) {
            return response()->json([
                'message' => 'Captcha jawaban salah',
                'errors' => ['captcha_answer' => ['Jawaban captcha tidak sesuai']],
            ], 422);
        }

        $user = User::create([
            'name'     => $validated['name'],
            'email'    => $validated['email'],
            'password' => Hash::make($validated['password']),
        ]);

        $token = $user->createToken('template')->plainTextToken;

        return response()->json([
            'user'  => $user,
            'token' => $token,
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        if (!Auth::attempt($request->only('email', 'password'))) {
            throw ValidationException::withMessages([
                'email' => ['Email atau password salah.'],
            ]);
        }

        $token = $request->user()->createToken('template')->plainTextToken;

        return response()->json([
            'user'  => $request->user(),
            'token' => $token,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logout berhasil.']);
    }

    public function me(Request $request)
    {
        return response()->json($request->user());
    }

    public function forgotPassword(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email|exists:users',
        ]);

        $user = User::where('email', $validated['email'])->first();
        
        // Debug: check apakah user ketemu
        if (!$user) {
            return response()->json([
                'message' => 'User tidak ditemukan',
            ], 404);
        }

        // Generate reset token
        $resetToken = Str::random(32);
        
        // Debug: check sebelum update
        \Log::info('Reset token generate: ' . $resetToken);
        \Log::info('User ID: ' . $user->id);

        // Update user
        $updated = $user->update([
            'reset_token' => $resetToken,
            'reset_token_expires_at' => now()->addHour(),
        ]);

        // Debug: check hasil update
        \Log::info('Update result: ' . ($updated ? 'true' : 'false'));

        // Build reset URL
        $resetUrl = env('APP_URL_FRONTEND') . '/reset-password?token=' . $resetToken;

        // Send email
        Mail::to($user->email)->send(new ResetPasswordMail($resetUrl, $user->name));

        return response()->json([
            'message' => 'Email reset password sudah dikirim',
        ]);
    }

    public function verifyResetToken(Request $request)
    {
        $validated = $request->validate([
            'token' => 'required|string',
        ]);

        $user = User::where('reset_token', $validated['token'])->first();

        if (!$user || now()->isAfter($user->reset_token_expires_at)) {
            return response()->json([
                'message' => 'Token tidak valid atau sudah expired',
            ], 422);
        }

        return response()->json([
            'message' => 'Token valid',
            'email' => $user->email,
        ]);
    }

    public function resetPassword(Request $request)
    {
        $validated = $request->validate([
            'token' => 'required|string',
            'password' => 'required|min:8|confirmed',
        ]);

        $user = User::where('reset_token', $validated['token'])->first();

        if (!$user || now()->isAfter($user->reset_token_expires_at)) {
            return response()->json([
                'message' => 'Token tidak valid atau sudah expired',
            ], 422);
        }

        // Update password & clear token
        $user->update([
            'password' => Hash::make($validated['password']),
            'reset_token' => null,
            'reset_token_expires_at' => null,
        ]);

        return response()->json([
            'message' => 'Password berhasil direset',
        ]);
    }
}
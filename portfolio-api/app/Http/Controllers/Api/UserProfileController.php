<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\UserProfile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class UserProfileController extends Controller
{
    // Ambil profil user yang sedang login
    public function show(Request $request)
    {
        $user = $request->user();
        $profile = $user->profile;

        return response()->json([
            'user' => [
                'id'                => $user->id,
                'name'              => $user->name,
                'email'             => $user->email,
                'email_verified_at' => $user->email_verified_at,
            ],
            'profile' => $profile,
        ]);
    }

    // Update info profil (personal info + address + social links)
    public function update(Request $request)
    {
        $validated = $request->validate([
            'first_name'  => 'nullable|string|max:100',
            'last_name'   => 'nullable|string|max:100',
            'phone'       => 'nullable|string|max:20',
            'bio'         => 'nullable|string|max:500',
            'country'     => 'nullable|string|max:100',
            'city'        => 'nullable|string|max:100',
            'postal_code' => 'nullable|string|max:20',
            'facebook'    => 'nullable|url|max:255',
            'twitter'     => 'nullable|url|max:255',
            'linkedin'    => 'nullable|url|max:255',
            'instagram'   => 'nullable|url|max:255',
        ]);

        $profile = $request->user()->profile()->updateOrCreate(
            ['user_id' => $request->user()->id],
            $validated
        );

        return response()->json([
            'message' => 'Profile updated successfully.',
            'profile' => $profile,
        ]);
    }

    // Upload avatar
    public function uploadAvatar(Request $request)
    {
        $request->validate([
            'avatar' => 'required|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        $user = $request->user();
        $profile = $user->profile;

        // Hapus avatar lama kalau ada
        if ($profile && $profile->avatar) {
            $oldPath = str_replace('/storage/', 'public/', $profile->avatar);
            Storage::delete($oldPath);
        }

        // Simpan avatar baru
        $path = $request->file('avatar')->store('public/avatars');
        $url = Storage::url($path);

        $user->profile()->updateOrCreate(
            ['user_id' => $user->id],
            ['avatar' => $url]
        );

        return response()->json([
            'message' => 'Avatar uploaded successfully.',
            'avatar'  => $url,
        ]);
    }

    // Hapus avatar (reset ke inisial)
    public function deleteAvatar(Request $request)
    {
        $user = $request->user();
        $profile = $user->profile;

        if ($profile && $profile->avatar) {
            $oldPath = str_replace('/storage/', 'public/', $profile->avatar);
            Storage::delete($oldPath);

            $profile->update(['avatar' => null]);
        }

        return response()->json([
            'message' => 'Avatar removed successfully.',
        ]);
    }
}
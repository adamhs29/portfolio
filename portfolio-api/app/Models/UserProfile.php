<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'user_id',
    'first_name', 'last_name',
    'phone', 'bio',
    'country', 'city', 'postal_code',
    'avatar',
    'facebook', 'twitter', 'linkedin', 'instagram',
])]
class UserProfile extends Model
{
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
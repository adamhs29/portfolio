<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['email', 'ip_address', 'user_agent', 'status'])]
class LoginAttempt extends Model
{
}
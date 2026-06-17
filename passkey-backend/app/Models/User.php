<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;
use Laravel\Passkeys\Contracts\PasskeyUser;
use Laravel\Passkeys\PasskeyAuthenticatable;

class User extends Authenticatable implements PasskeyUser
{
    use HasApiTokens, PasskeyAuthenticatable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'passkey_registration_options',
    ];
}
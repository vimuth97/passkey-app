<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\PasskeyAuthController;
use App\Models\User;

Route::get('/passkeys/register/options', [PasskeyAuthController::class, 'getRegistrationOptions'])
     ->middleware('auth:sanctum');
Route::post('/passkeys/register', [PasskeyAuthController::class, 'registerPasskey'])
     ->middleware('auth:sanctum');

Route::get('/passkeys/login/options', [PasskeyAuthController::class, 'getLoginOptions']);
Route::post('/passkeys/login', [PasskeyAuthController::class, 'verifyLogin']);


/*
    The Laravel passkey library requires a JWT to register a new user with a passkey.
    This endpoint replicates a normal login flow. In a real application, you can use email or phone number
    verification and issue a short-lived token during registration (this is not required during login).
*/
Route::get('/dev/bypass-token', function () {
    $user = User::firstOrCreate(
        ['email' => 'vimuth.rm@gmail.com'],
        ['name' => 'Vimuth Ranmuthu', 'password' => bcrypt('secret')]
    );

    $token = $user->createToken('test-token')->plainTextToken;

    return response()->json([
        'message' => 'Use this token in your React Native headers!',
        'token' => $token,
        'user_id' => $user->id
    ]);
});

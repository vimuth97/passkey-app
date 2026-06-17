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

Route::get('/dev/bypass-token', function () {
    $user = User::firstOrCreate(
        ['email' => 'vimuthrulz97@gmail.com'],
        ['name' => 'Vimuth Ranmuthu', 'password' => bcrypt('secret')]
    );

    $token = $user->createToken('test-token')->plainTextToken;

    return response()->json([
        'message' => 'Use this token in your React Native headers!',
        'token' => $token,
        'user_id' => $user->id
    ]);
});

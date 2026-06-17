<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\PasskeyAuthController;
use App\Models\User;

Route::get('/', function () {
    return view('welcome');
});
Route::get('/passkeys/register/options', [PasskeyAuthController::class, 'getRegistrationOptions'])
     ->middleware('auth:sanctum');

// mock login endpoint to generate a JWT
Route::get('/dev/bypass-token', function () {
    $user = User::firstOrCreate(
        ['email' => 'test@example.com'],
        ['name' => 'Dev Tester', 'password' => bcrypt('secret')]
    );

    $token = $user->createToken('test-token')->plainTextToken;

    return response()->json([
        'message' => 'Use this token in your React Native headers!',
        'token' => $token,
        'user_id' => $user->id
    ]);
});
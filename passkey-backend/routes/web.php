<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\PasskeyAuthController;

Route::get('/', function () {
    return view('welcome');
});
Route::get('/passkeys/register/options', [PasskeyAuthController::class, 'getRegistrationOptions']);
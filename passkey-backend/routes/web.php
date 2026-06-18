<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/.well-known/assetlinks.json', function () {
    return response()->file(public_path('.well-known/assetlinks.json'), [
        'Content-Type' => 'application/json',
        'ngrok-skip-browser-warning' => 'true',
        'Access-Control-Allow-Origin' => '*',
    ]);
});

Route::get('/.well-known/webauthn', function () {
    return response()->json([
        'origins' => [
            'android:apk-key-hash:FAC61745DC0903786FB9EDE62A962B399F7348F0BB6F899B8332667591033B9C'
        ]
    ])->header('Content-Type', 'application/json'); // Forces correct MIME type string
});
<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class PasskeyAuthController extends Controller
{
    public function getRegistrationOptions(Request $request)
    {
        return response()->json([
            'message' => 'Hello world'
        ]);
    }

    public function registerPasskey(Request $request)
    {
        // validate attestation + store public key
    }

    public function getLoginOptions(Request $request)
    {
        // generate assertion challenge
    }

    public function verifyLogin(Request $request)
    {
        // verify login + issue token
    }
}
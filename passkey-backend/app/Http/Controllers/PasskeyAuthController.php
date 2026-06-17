<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Laravel\Passkeys\Actions\GenerateRegistrationOptions;
use Laravel\Passkeys\Actions\GenerateVerificationOptions;
use Laravel\Passkeys\Actions\StorePasskey;
use Laravel\Passkeys\Actions\VerifyPasskey;
use Laravel\Passkeys\Support\WebAuthn;
use Webauthn\PublicKeyCredential;
use Webauthn\PublicKeyCredentialCreationOptions;
use Webauthn\PublicKeyCredentialRequestOptions;

class PasskeyAuthController extends Controller
{
    public function getRegistrationOptions(Request $request): JsonResponse
    {
        try {
            $user = $request->user();

            if (!$user) {
                return response()->json(['success' => false, 'message' => 'Unauthenticated.'], 401);
            }

            $options = app(GenerateRegistrationOptions::class)($user);
            $json    = WebAuthn::toJson($options);

            $user->passkey_registration_options = $json;
            $user->save();

            return response()->json(json_decode($json));

        } catch (\Exception $e) {
            Log::error('Passkey registration options failed: ' . $e->getMessage());
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    public function registerPasskey(Request $request): JsonResponse
    {
        try {
            $user = $request->user();

            $credential = WebAuthn::fromJson(json_encode($request->all()), PublicKeyCredential::class);
            $options    = WebAuthn::fromJson($user->passkey_registration_options, PublicKeyCredentialCreationOptions::class);

            $passkey = app(StorePasskey::class)(
                user: $user,
                name: $request->input('name', 'My Passkey'),
                credential: $credential,
                options: $options
            );

            return response()->json(['success' => true, 'passkey_id' => $passkey->id]);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 422);
        }
    }

    public function getLoginOptions(Request $request): JsonResponse
    {
        try {
            $options = app(GenerateVerificationOptions::class)();

            // Store options in session so they can be verified during login
            $json = WebAuthn::toJson($options);

            session(['passkey_login_options' => $json]);

            return response()->json(json_decode($json));

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    public function verifyLogin(Request $request): JsonResponse
    {
        try {
            $credential = WebAuthn::fromJson(json_encode($request->all()), PublicKeyCredential::class);
            $options    = WebAuthn::fromJson(session('passkey_login_options'), PublicKeyCredentialRequestOptions::class);

            $passkey = app(VerifyPasskey::class)($credential, $options);
            $user    = $passkey->user;

            return response()->json([
                'success' => true,
                'user'    => ['id' => $user->id, 'email' => $user->email],
            ]);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 401);
        }
    }
}

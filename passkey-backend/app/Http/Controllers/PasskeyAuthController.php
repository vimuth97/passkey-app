<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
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
            /** @var User $user */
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
        // Point 6: strict backend validation — never trust frontend structure
        $request->validate([
            'id'       => 'required|string',
            'rawId'    => 'required|string',
            'type'     => 'required|string|in:public-key',
            'response' => 'required|array',
            'response.clientDataJSON'    => 'required|string',
            'response.attestationObject' => 'required|string',
        ]);

        try {
            /** @var User $user */
            $user = $request->user();

            $storedOptions = $user->passkey_registration_options;
            if (!$storedOptions) {
                return response()->json(['success' => false, 'message' => 'No registration options found. Request new options.'], 422);
            }

            // Point 3: verify clientDataJSON.challenge matches stored challenge
            $clientData = json_decode(base64_decode(strtr($request->input('response.clientDataJSON'), '-_', '+/')), true);
            $storedChallenge = json_decode($storedOptions, true)['challenge'] ?? null;
            if (!$clientData || ($clientData['challenge'] ?? null) !== $storedChallenge) {
                return response()->json(['success' => false, 'message' => 'Challenge mismatch.'], 422);
            }

            $credential = WebAuthn::fromJson(json_encode($request->only(['id', 'rawId', 'type', 'response'])), PublicKeyCredential::class);
            $options    = WebAuthn::fromJson($storedOptions, PublicKeyCredentialCreationOptions::class);

            // Consume options immediately to prevent replay
            $user->passkey_registration_options = null;
            $user->save();

            $passkey = app(StorePasskey::class)(
                user: $user,
                name: 'My Passkey',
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
            $json    = WebAuthn::toJson($options);

            // user-scoped cache key
            // cryptographically strong token (32 bytes random = 256-bit entropy)
            $challengeToken = bin2hex(random_bytes(32));
            $cacheKey       = 'passkey_login:' . $challengeToken;

            Cache::put($cacheKey, $json, now()->addMinutes(5));

            return response()->json([
                ...json_decode($json, true),
                '_challenge_token' => $challengeToken,
            ]);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }


    public function verifyLogin(Request $request): JsonResponse
    {
        // strict backend validation
        $request->validate([
            '_challenge_token'           => 'required|string|size:64',
            'id'                         => 'required|string',
            'rawId'                      => 'required|string',
            'type'                       => 'required|string|in:public-key',
            'response'                   => 'required|array',
            'response.clientDataJSON'    => 'required|string',
            'response.authenticatorData' => 'required|string',
            'response.signature'         => 'required|string',
        ]);

        try {
            $challengeToken = $request->input('_challenge_token');
            $cacheKey       = 'passkey_login:' . $challengeToken;

            // Cache::pull deletes after one use — prevents replay
            $json = Cache::pull($cacheKey);

            if (!$json) {
                return response()->json(['success' => false, 'message' => 'Challenge expired or not found.'], 422);
            }

            // verify clientDataJSON.challenge matches the cached challenge
            $clientData      = json_decode(base64_decode(strtr($request->input('response.clientDataJSON'), '-_', '+/')), true);
            $cachedChallenge = json_decode($json, true)['challenge'] ?? null;
            if (!$clientData || ($clientData['challenge'] ?? null) !== $cachedChallenge) {
                return response()->json(['success' => false, 'message' => 'Challenge mismatch.'], 422);
            }

            $payload    = $request->only(['id', 'rawId', 'type', 'response']);
            $credential = WebAuthn::fromJson(json_encode($payload), PublicKeyCredential::class);
            $options    = WebAuthn::fromJson($json, PublicKeyCredentialRequestOptions::class);

            $passkey = app(VerifyPasskey::class)($credential, $options);
            /** @var User $user */
            $user = $passkey->user;

            $token = $user->createToken('passkey-login')->plainTextToken;

            return response()->json([
                'success' => true,
                'token'   => $token,
                'user'    => ['id' => $user->id, 'email' => $user->email],
            ]);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 401);
        }
    }
}

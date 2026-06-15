import { Passkey } from 'react-native-passkey';

export async function loginWithPasskey() {
  // 1. Ask Laravel for a login assertion challenge (Steps 2-4)
  const response = await fetch('https://your-api.com/api/passkeys/login/options');
  const loginOptions = await response.json();

  try {
    // 2. Device searches its hardware vault for the private key matching the domain (Steps 5-8)
    const assertionResult = await Passkey.get(loginOptions);

    // 3. Send the Assertion signature back to Laravel to verify mathematically (Steps 9-10)
    const verifyResponse = await fetch('https://your-api.com/api/passkeys/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(assertionResult),
    });

    const loginResult = await verifyResponse.json();
    if (loginResult.token) {
       // Save your API Sanctum authorization token and grant dashboard access! (Step 13)
    }
  } catch (error) {
     console.error("Authentication failed", error);
  }
}

export async function registerDevicePasskey() {
  // 1. Fetch challenge and configuration from Laravel API (Steps 2-3)
  const response = await fetch('https://your-api.com/passkeys/register/options');
  const creationOptions = await response.json();

  try {
    // 2. Pass options down to the device's secure hardware vault (Steps 4-7)
    // This triggers the native FaceID / TouchID / Fingerprint biometric popup
    const attestationResult = await Passkey.create(creationOptions);

    // 3. Forward the tamper-evident payload back to Laravel (Steps 8-9)
    await fetch('https://your-api.com/api/passkeys/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(attestationResult),
    });

    alert("Passkey successfully bound to your account!"); // Step 12
  } catch (error) {
    console.error("Passkey registration failed", error);
  }
}
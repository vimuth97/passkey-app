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


export async function registerDevicePasskey(userToken) {
  try {
    // -------------------------------------------------------------------------
    // STEP 1: Request Registration Options from Laravel (Document Step 2 & 3)
    // -------------------------------------------------------------------------
    console.log("Fetching registration options...");
    const optionsResponse = await fetch(`${process.env.EXPO_PUBLIC_API_BASE_URL}/passkeys/register/options`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${userToken}` // Authenticates the request to your user
      }
    });

    if (!optionsResponse.ok) {
      throw new Error(`Failed to fetch options: ${optionsResponse.statusText}`);
    }

    // This JSON contains the random challenge, Relying Party info, and user metadata
    const creationOptions = await optionsResponse.json();
        console.log("Registration options response status:", creationOptions);
    console.log("Options received from Laravel successfully.");

    // -------------------------------------------------------------------------
    // STEP 2: Pass Options to the Device's Native Hardware (Document Steps 4 to 8)
    // -------------------------------------------------------------------------
    console.log("Launching device biometric vault prompt...");
    // This triggers iOS FaceID/TouchID or Android Biometric Prompt natively.
    // The device securely signs the challenge and returns the Attestation Object.
    const attestationObject = await Passkey.create(creationOptions);
    console.log("Device passkey generated successfully.");

    // -------------------------------------------------------------------------
    // STEP 3: Send the Attestation Payload Back to Laravel (Document Steps 9 & 10)
    // -------------------------------------------------------------------------
    console.log("Sending attestation object to backend for verification...");
    const verificationResponse = await fetch(`${process.env.EXPO_PUBLIC_API_BASE_URL}/passkeys/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${userToken}`,
        // If your Laravel backend uses web state middleware, include the CSRF token if required,
        // otherwise ensure these routes are managed under the 'api' middleware group.
      },
      body: JSON.stringify(attestationObject) // Sending the exact payload the device generated
    });

    const verificationResult = await verificationResponse.json();

    if (verificationResponse.ok) {
      console.log("Registration successful!", verificationResult);
      alert("Success! Your passkey is now linked to your account."); // Document Step 12
    } else {
      console.error("Backend validation failed:", verificationResult);
      alert(`Registration failed: ${verificationResult.message || 'Unknown error'}`);
    }

  } catch (error) {
    console.error("End-to-End Passkey Registration Error:", error);
    alert(`Passkey error: ${error.message}`);
  }
}
import { Passkey } from "react-native-passkey";
import localStorage from "@react-native-async-storage/async-storage";

export async function loginWithPasskey() {
  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_BASE_URL}/passkeys/login/options`,
  );
  console.log("Login options response status:", response);
  const loginOptions = await response.json();

  try {
    const { _challenge_token, ...passkeyOptions } = loginOptions;
    const sanitized = JSON.parse(JSON.stringify(passkeyOptions, (_, v) => v ?? undefined));
    const assertionResult = await Passkey.get(sanitized);

    const verifyResponse = await fetch(
      `${process.env.EXPO_PUBLIC_API_BASE_URL}/passkeys/login`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...assertionResult, _challenge_token }),
      },
    );

    const loginResult = await verifyResponse.json();
    if (loginResult.token) {
      localStorage.setItem("userToken", loginResult.token);
      alert("Signed In Successfully with Passkey!");
    }
  } catch (error) {
    console.error("Authentication failed", error);
  }
}

export async function registerDevicePasskey(userToken) {
  try {
    // -------------------------------------------------------------------------
    // STEP 1: Request Registration Options from Laravel
    // -------------------------------------------------------------------------
    console.log("Fetching registration options...");
    const optionsResponse = await fetch(
      `${process.env.EXPO_PUBLIC_API_BASE_URL}/passkeys/register/options`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${userToken}`,
        },
      },
    );

    if (!optionsResponse.ok) {
      throw new Error(`Failed to fetch options: ${optionsResponse.statusText}`);
    }

    // This JSON contains the random challenge, Relying Party info, and user metadata
    const creationOptions = await optionsResponse.json();
    console.log("Registration options response status:", creationOptions);
    console.log("Options received from Laravel successfully.");

    // -------------------------------------------------------------------------
    // STEP 2: Pass Options to the Device's Native Hardware
    // -------------------------------------------------------------------------
    console.log("Launching device biometric vault prompt...");
    // Strip null/undefined fields Android's Credential Manager rejects
    const sanitized = JSON.parse(JSON.stringify(creationOptions, (_, v) => v ?? undefined));
    const attestationObject = await Passkey.create(sanitized);
    console.log("Device passkey generated successfully.");

    // -------------------------------------------------------------------------
    // STEP 3: Send the Attestation Payload Back to Laravel
    // -------------------------------------------------------------------------
    console.log(
      "Sending attestation object to backend for verification...",
      attestationObject,
    );
    const verificationResponse = await fetch(
      `${process.env.EXPO_PUBLIC_API_BASE_URL}/passkeys/register`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify(attestationObject), // Sending the exact payload the device generated
      },
    );

    const verificationResult = await verificationResponse.json();

    if (verificationResponse.ok) {
      console.log("Registration successful!", verificationResult);
      alert("Success! Your passkey is now linked to your account.");
    } else {
      console.error("Backend validation failed:", verificationResult);
      alert(
        `Registration failed: ${verificationResult.message || "Unknown error"}`,
      );
    }
  } catch (error) {
    console.error("End-to-End Passkey Registration Error:", error);
    alert(`Passkey error: ${error.message}`);
  }
}

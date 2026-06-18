import { useState } from "react";
import { create } from "@github/webauthn-json";
import { KeyRound, Fingerprint, Mail, Loader2 } from "lucide-react";

// Use your active backend ngrok tunnel URL
const API_BASE_URL =
  "https://womanly-pseudocrystalline-krystal.ngrok-free.dev/api";

export default function PasskeyAuth() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // -------------------------------------------------------------------------
  // END-TO-END PASSKEY SIGN UP / REGISTRATION
  // -------------------------------------------------------------------------
  const handleSignUp = async (e) => {
    e.preventDefault();
    if (!email) return showMsg("error", "Please enter your email address");

    setIsLoading(true);
    showMsg("", "");

    try {
      // 1. Get a development bypass token to simulate authentication context
      const bypassRes = await fetch(`${API_BASE_URL}/dev/bypass-token`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          "ngrok-skip-browser-warning": "true",
        },
      });
      const bypassData = await bypassRes.json();
      const token = bypassData.token;

      // 2. Fetch public key creation parameters from your Laravel custom controller
      const optionsResponse = await fetch(
        `${API_BASE_URL}/passkeys/register/options`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      if (!optionsResponse.ok)
        throw new Error("Could not fetch registration options from Laravel");
      const creationOptions = await optionsResponse.json();

      // 3. Hand the options directly to the browser's hardware module via webauthn-json wrapper
      // This will trigger Windows Hello, Touch ID, or Face ID on your computer
      const attestationObject = await create({
        publicKey: creationOptions.publicKey || creationOptions,
      });

      // 4. Send the signed attestation back to Laravel to verify and save to MySQL
      const verificationResponse = await fetch(
        `${API_BASE_URL}/passkeys/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(attestationObject),
        },
      );

      const result = await verificationResponse.json();

      if (verificationResponse.ok) {
        showMsg(
          "success",
          "Passkey successfully created and bound to your account!",
        );
      } else {
        throw new Error(result.message || "Backend validation failed");
      }
    } catch (error) {
      console.error(error);
      showMsg(
        "error",
        error.message ||
          "An unexpected error occurred during passkey generation",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const showMsg = (type, text) => setMessage({ type, text });

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <div style={styles.iconContainer}>
          <Fingerprint size={40} color="#2563EB" />
        </div>
        <h2 style={styles.title}>Create Web Passkey</h2>
        <p style={styles.subtitle}>
          Register your device hardware to enable true passwordless SSO access.
        </p>
      </div>

      <form onSubmit={handleSignUp} style={styles.form}>
        <label style={styles.label}>Email Address</label>
        <div style={styles.inputWrapper}>
          <Mail size={18} color="#9CA3AF" style={styles.inputIcon} />
          <input
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
            disabled={isLoading}
          />
        </div>

        {message.text && (
          <div
            style={
              message.type === "error" ? styles.errorBox : styles.successBox
            }
          >
            {message.text}
          </div>
        )}

        <button type="submit" style={styles.button} disabled={isLoading}>
          {isLoading ? (
            <Loader2
              size={20}
              className="animate-spin"
              style={{ color: "#fff" }}
            />
          ) : (
            <>
              <KeyRound size={18} style={{ marginRight: 8 }} />
              Register Passkey
            </>
          )}
        </button>
      </form>
    </div>
  );
}

// Minimalist, Clean CSS-in-JS layout
const styles = {
  card: {
    backgroundColor: "#fff",
    padding: "32px",
    borderRadius: "16px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
    width: "100%",
    maxWidth: "400px",
    textAlign: "center",
  },
  header: { marginBottom: "24px" },
  iconContainer: {
    width: "70px",
    height: "70px",
    borderRadius: "50%",
    backgroundColor: "#EFF6FF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 16px",
  },
  title: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#1F2937",
    margin: "0 0 8px 0",
  },
  subtitle: {
    fontSize: "14px",
    color: "#4B5563",
    lineHeight: "20px",
    margin: 0,
  },
  form: { display: "flex", flexDirection: "column", textAlign: "left" },
  label: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#374151",
    marginBottom: "6px",
  },
  inputWrapper: {
    display: "flex",
    alignItems: "center",
    border: "1px solid #D1D5DB",
    borderRadius: "8px",
    padding: "0 12px",
    height: "46px",
    backgroundColor: "#fff",
    marginBottom: "20px",
  },
  inputIcon: { marginRight: "8px" },
  input: {
    border: "none",
    width: "100%",
    height: "100%",
    outline: "none",
    fontSize: "15px",
    color: "#1F2937",
  },
  button: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2563EB",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    height: "46px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background-color 0.2s",
  },
  errorBox: {
    padding: "10px 12px",
    borderRadius: "6px",
    backgroundColor: "#FEF2F2",
    color: "#DC2626",
    fontSize: "13px",
    marginBottom: "16px",
    border: "1px solid #FCA5A5",
  },
  successBox: {
    padding: "10px 12px",
    borderRadius: "6px",
    backgroundColor: "#F0FDF4",
    color: "#16A34A",
    fontSize: "13px",
    marginBottom: "16px",
    border: "1px solid #BBF7D0",
  },
};

import { useState } from 'react';
import { get } from '@github/webauthn-json';
import { KeyRound, Fingerprint, Mail, Loader2 } from 'lucide-react';

const API_BASE_URL = 'https://womanly-pseudocrystalline-krystal.ngrok-free.dev/api';

export default function PasskeyLogin() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleSignIn = async (e) => {
    e.preventDefault();
    if (!email) return showMsg('error', 'Please enter your email address');

    setIsLoading(true);
    showMsg('', '');

    try {
      // 1. Fetch public key request assertions/options from Laravel
      const optionsResponse = await fetch(`${API_BASE_URL}/passkeys/login/options`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
      });

      if (!optionsResponse.ok) {
        const errorData = await optionsResponse.json();
        throw new Error(errorData.message || 'Could not fetch login options from Laravel');
      }
      
      const loginOptions = await optionsResponse.json();

      // Extract challenge token before passing options to browser
      const { _challenge_token, ...publicKeyOptions } = loginOptions;

      const assertionObject = await get({
        publicKey: publicKeyOptions,
      });

      // Send the signed cryptographic assertion + challenge token back to Laravel
      const verificationResponse = await fetch(`${API_BASE_URL}/passkeys/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify({ ...assertionObject, _challenge_token }),
      });

      const result = await verificationResponse.json();

      if (verificationResponse.ok) {
        showMsg('success', 'Successfully authenticated! Logged in...');
        // TODO: Save your session JWT token, redirect user to dashboard, etc.
        // if (result.token) localStorage.setItem('user_session_token', result.token);
      } else {
        throw new Error(result.message || 'Passkey verification failed');
      }

    } catch (error) {
      console.error(error);
      showMsg('error', error.message || 'An unexpected error occurred during login');
    } finally {
      setIsLoading(false);
    }
  };

  const showMsg = (type, text) => setMessage({ type, text });

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <div style={styles.iconContainer}>
          <Fingerprint size={40} color="#10B981" /> {/* Changed color to green for login context */}
        </div>
        <h2 style={styles.title}>Login with Passkey</h2>
        <p style={styles.subtitle}>
          Verify your identity using your device biometrics for secure access.
        </p>
      </div>

      <form onSubmit={handleSignIn} style={styles.form}>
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
          <div style={message.type === 'error' ? styles.errorBox : styles.successBox}>
            {message.text}
          </div>
        )}

        <button type="submit" style={styles.button} disabled={isLoading}>
          {isLoading ? (
            <Loader2 size={20} className="animate-spin" style={{ color: '#fff' }} />
          ) : (
            <>
              <KeyRound size={18} style={{ marginRight: 8 }} />
              Verify Passkey
            </>
          )}
        </button>
      </form>
    </div>
  );
}


const styles = {
  card: {
    backgroundColor: '#fff',
    padding: '32px',
    borderRadius: '16px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    width: '100%',
    maxWidth: '400px',
    textAlign: 'center',
  },
  header: { marginBottom: '24px' },
  iconContainer: {
    width: '70px',
    height: '70px',
    borderRadius: '50%',
    backgroundColor: '#E6F4EA',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 16px',
  },
  title: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1F2937',
    margin: '0 0 8px 0',
  },
  subtitle: {
    fontSize: '14px',
    color: '#4B5563',
    lineHeight: '20px',
    margin: 0,
  },
  form: { display: 'flex', flexDirection: 'column', textAlign: 'left' },
  label: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#374151',
    marginBottom: '6px',
  },
  inputWrapper: {
    display: 'flex',
    alignItems: 'center',
    border: '1px solid #D1D5DB',
    borderRadius: '8px',
    padding: '0 12px',
    height: '46px',
    backgroundColor: '#fff',
    marginBottom: '20px',
  },
  inputIcon: { marginRight: '8px' },
  input: {
    border: 'none',
    width: '100%',
    height: '100%',
    outline: 'none',
    fontSize: '15px',
    color: '#1F2937',
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: "#2563EB",
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    height: '46px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  errorBox: {
    padding: '10px 12px',
    borderRadius: '6px',
    backgroundColor: '#FEF2F2',
    color: '#DC2626',
    fontSize: '13px',
    marginBottom: '16px',
    border: '1px solid #FCA5A5',
  },
  successBox: {
    padding: '10px 12px',
    borderRadius: '6px',
    backgroundColor: '#F0FDF4',
    color: '#16A34A',
    fontSize: '13px',
    marginBottom: '16px',
    border: '1px solid #BBF7D0',
  },
};
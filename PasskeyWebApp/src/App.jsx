import { useState } from 'react';
import PasskeyAuth from './PasskeySignup';
import PasskeyLogin from './PasskeyLogin';

function App() {
  const [view, setView] = useState('login');

  return (
    <div style={styles.container}>
      <div style={styles.wrapper}>

        {view === 'login' ? <PasskeyLogin /> : <PasskeyAuth />}

        <div style={styles.toggleFooter}>
          {view === 'login' ? (
            <p style={styles.text}>
              Don't have a passkey bound yet?{' '}
              <button onClick={() => setView('register')} style={styles.linkButton}>
                Register a new Passkey
              </button>
            </p>
          ) : (
            <p style={styles.text}>
              Already registered your device?{' '}
              <button onClick={() => setView('login')} style={styles.linkButton}>
                Log in with Passkey
              </button>
            </p>
          )}
        </div>

      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
    width: '100%',
    maxWidth: '400px'
  },
  toggleFooter: {
    textAlign: 'center',
    marginTop: '8px'
  },
  text: {
    fontSize: '14px',
    color: '#4B5563',
    margin: 0
  },
  linkButton: {
    background: 'none',
    border: 'none',
    color: '#2563EB',
    fontWeight: '600',
    cursor: 'pointer',
    padding: 0,
    textDecoration: 'underline',
    fontSize: '14px',
    marginLeft: '4px'
  }
};

export default App;
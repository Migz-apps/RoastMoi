import api from '../api/axiosConfig';

/**
 * useWebAuthn
 * Full round-trip: gets options from backend → prompts sensor → sends result back.
 * Every failure throws a human-readable Error so callers show it directly.
 */
export const useWebAuthn = () => {
  const isSupported =
    typeof window !== 'undefined' &&
    !!window.PublicKeyCredential &&
    typeof navigator.credentials?.create === 'function';

  // base64url → Uint8Array
  const b64urlToUint8 = (str) => {
    const b64 = str.replace(/-/g, '+').replace(/_/g, '/');
    const raw = atob(b64);
    return Uint8Array.from([...raw].map(c => c.charCodeAt(0)));
  };

  // ArrayBuffer → base64
  const bufToB64 = (buf) =>
    btoa(String.fromCharCode(...new Uint8Array(buf)));

  // ════════════════════════════════════════════════════════════════════════════
  // REGISTER fingerprint during signup
  // ════════════════════════════════════════════════════════════════════════════
  const registerFingerprint = async (username) => {
    if (!isSupported) throw new Error('Fingerprint not supported on this device.');

    // 1. Get options
    let options;
    try {
      const res = await api.post('/auth/passkey/register-options', { username });
      options = res.data;
    } catch (err) {
      console.error('register-options:', err.response?.data || err.message);
      throw new Error('Could not start fingerprint setup.');
    }

    // 2. Decode binary fields (backend sends base64url strings)
    try {
      options.challenge = b64urlToUint8(options.challenge);
      options.user.id   = b64urlToUint8(options.user.id);
      if (options.excludeCredentials?.length) {
        options.excludeCredentials = options.excludeCredentials.map(c => ({
          ...c, id: b64urlToUint8(c.id),
        }));
      }
    } catch (e) {
      console.error('options decode:', e);
      throw new Error('Fingerprint setup error.');
    }

    // 3. Prompt the fingerprint sensor
    let credential;
    try {
      credential = await navigator.credentials.create({ publicKey: options });
    } catch (err) {
      // NotAllowedError = user cancelled or no sensor
      // SecurityError   = rpID/origin mismatch
      console.error('credentials.create:', err.name, err.message);
      if (err.name === 'SecurityError') {
        throw new Error('Fingerprint config error — check WEBAUTHN_ORIGIN in .env');
      }
      throw new Error('Fingerprint not recognised.');
    }

    if (!credential) throw new Error('Fingerprint not recognised.');

    // 4. Serialise for the network
    const serialised = {
      id:    credential.id,
      rawId: bufToB64(credential.rawId),
      type:  credential.type,
      response: {
        attestationObject: bufToB64(credential.response.attestationObject),
        clientDataJSON:    bufToB64(credential.response.clientDataJSON),
      },
    };

    // 5. Send to backend to store
    try {
      await api.post('/auth/passkey/register-verify', { username, credential: serialised });
    } catch (err) {
      console.error('register-verify:', err.response?.data || err.message);
      throw new Error(err.response?.data?.message || 'Fingerprint not recognised.');
    }

    return serialised;
  };

  // ════════════════════════════════════════════════════════════════════════════
  // LOGIN with fingerprint
  // ════════════════════════════════════════════════════════════════════════════
  const loginWithFingerprint = async (identifier) => {
    if (!isSupported) throw new Error('Fingerprint not supported on this device.');

    // 1. Get options
    let options;
    try {
      const res = await api.post('/auth/passkey/login-options', { identifier });
      options = res.data;
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      console.error('login-options:', msg);
      if (err.response?.status === 404) throw new Error('Identity not found.');
      throw new Error('Could not start fingerprint login.');
    }

    // 2. Decode binary fields
    try {
      options.challenge = b64urlToUint8(options.challenge);
      if (options.allowCredentials?.length) {
        options.allowCredentials = options.allowCredentials.map(c => ({
          ...c, id: b64urlToUint8(c.id),
        }));
      }
    } catch (e) {
      console.error('options decode:', e);
      throw new Error('Fingerprint setup error.');
    }

    // 3. Prompt sensor
    let assertion;
    try {
      assertion = await navigator.credentials.get({ publicKey: options });
    } catch (err) {
      console.error('credentials.get:', err.name, err.message);
      if (err.name === 'SecurityError') {
        throw new Error('Fingerprint config error — check WEBAUTHN_ORIGIN in .env');
      }
      throw new Error('Fingerprint not recognised.');
    }

    if (!assertion) throw new Error('Fingerprint not recognised.');

    // 4. Serialise assertion
    const credential = {
      id:    assertion.id,
      rawId: bufToB64(assertion.rawId),
      type:  assertion.type,
      response: {
        authenticatorData: bufToB64(assertion.response.authenticatorData),
        clientDataJSON:    bufToB64(assertion.response.clientDataJSON),
        signature:         bufToB64(assertion.response.signature),
        userHandle: assertion.response.userHandle
          ? bufToB64(assertion.response.userHandle)
          : null,
      },
    };

    // 5. Verify on backend — this also sets auth cookies
    try {
      const res = await api.post('/auth/passkey/login-verify', { identifier, credential });
      return res.data; // { user: { id, username } }
    } catch (err) {
      const msg = err.response?.data?.message || 'Fingerprint not recognised.';
      throw new Error(msg);
    }
  };

  return { registerFingerprint, loginWithFingerprint, isSupported };
};
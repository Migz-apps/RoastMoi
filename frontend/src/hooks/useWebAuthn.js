import api from '../api/axiosConfig';

export const useWebAuthn = () => {
  const registerFingerprint = async (email) => {
    try {
      const { data: options } = await api.post('/auth/passkey/register-options', { email });
      // Convert base64 challenge to ArrayBuffer
      options.challenge = Uint8Array.from(atob(options.challenge), c => c.charCodeAt(0));
      options.user.id = Uint8Array.from(atob(options.user.id), c => c.charCodeAt(0));

      const credential = await navigator.credentials.create({ publicKey: options });
      
      // Send back to server
      return {
        id: credential.id,
        rawId: btoa(String.fromCharCode(...new Uint8Array(credential.rawId))),
        type: credential.type,
        response: {
          attestationObject: btoa(String.fromCharCode(...new Uint8Array(credential.response.attestationObject))),
          clientDataJSON: btoa(String.fromCharCode(...new Uint8Array(credential.response.clientDataJSON))),
        }
      };
    } catch (err) {
      throw new Error("Fingerprint registration failed.");
    }
  };

  const loginWithFingerprint = async (identifier) => {
    try {
      const { data: options } = await api.post('/auth/passkey/login-options', { identifier });
      options.challenge = Uint8Array.from(atob(options.challenge), c => c.charCodeAt(0));
      options.allowCredentials?.forEach(cred => {
        cred.id = Uint8Array.from(atob(cred.id), c => c.charCodeAt(0));
      });

      const assertion = await navigator.credentials.get({ publicKey: options });
      return {
        id: assertion.id,
        rawId: btoa(String.fromCharCode(...new Uint8Array(assertion.rawId))),
        type: assertion.type,
        response: {
          authenticatorData: btoa(String.fromCharCode(...new Uint8Array(assertion.response.authenticatorData))),
          clientDataJSON: btoa(String.fromCharCode(...new Uint8Array(assertion.response.clientDataJSON))),
          signature: btoa(String.fromCharCode(...new Uint8Array(assertion.response.signature))),
          userHandle: assertion.response.userHandle ? btoa(String.fromCharCode(...new Uint8Array(assertion.response.userHandle))) : null,
        }
      };
    } catch (err) {
      throw new Error("Biometric authentication failed.");
    }
  };

  return { registerFingerprint, loginWithFingerprint };
};
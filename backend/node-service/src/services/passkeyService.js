const {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} = require('@simplewebauthn/server');

/**
 * rpID  must EXACTLY match the domain in the browser address bar.
 * On Chrome at http://localhost:5173  →  rpID = 'localhost'
 * In production at https://roastmoi.com  →  rpID = 'roastmoi.com'
 *
 * origin must be the full origin including port.
 * Chrome at http://localhost:5173  →  origin = 'http://localhost:5173'
 */
const rpName = 'ROASTMOI Arena';
const rpID   = process.env.WEBAUTHN_RP_ID   || 'localhost';
const origin = process.env.WEBAUTHN_ORIGIN  || 'http://localhost:5173';

console.log(`🔑  WebAuthn config: rpID="${rpID}"  origin="${origin}"`);

// In-memory challenge store (per-user, 60s TTL)
const challenges = new Map();

const storeChallenge = (key, challenge) =>
  challenges.set(key, { challenge, exp: Date.now() + 60_000 });

const getChallenge = (key) => {
  const e = challenges.get(key);
  if (!e) return null;
  if (Date.now() > e.exp) { challenges.delete(key); return null; }
  return e.challenge;
};

const clearChallenge = (key) => challenges.delete(key);

// ═══ REGISTER — get options ════════════════════════════════════════════════
exports.getRegistrationOptions = async (user) => {
  const options = await generateRegistrationOptions({
    rpName,
    rpID,
    userID:           Buffer.from(String(user.id)),
    userName:         user.username,
    userDisplayName:  user.username,
    attestationType:  'none',
    authenticatorSelection: {
      authenticatorAttachment: 'platform',   // built-in sensor
      residentKey:     'preferred',
      userVerification: 'required',
    },
    supportedAlgorithmIDs: [-7, -257],
  });
  storeChallenge(`reg_${user.id}`, options.challenge);
  return options;
};

// ═══ REGISTER — verify ════════════════════════════════════════════════════
exports.verifyRegistration = async (userId, body) => {
  const expectedChallenge = getChallenge(`reg_${userId}`);
  if (!expectedChallenge) throw new Error('Challenge expired. Try again.');

  const result = await verifyRegistrationResponse({
    response:          body,
    expectedChallenge,
    expectedOrigin:    origin,
    expectedRPID:      rpID,
  });

  if (!result.verified || !result.registrationInfo) {
    throw new Error('Fingerprint not recognised.');
  }
  clearChallenge(`reg_${userId}`);

  return {
    credentialID:        Buffer.from(result.registrationInfo.credentialID),
    credentialPublicKey: Buffer.from(result.registrationInfo.credentialPublicKey),
  };
};

// ═══ AUTH — get options ════════════════════════════════════════════════════
exports.getAuthenticationOptions = async (user) => {
  const allowCredentials = user.credential_id
    ? [{ id: Buffer.from(user.credential_id), type: 'public-key', transports: ['internal'] }]
    : [];

  const options = await generateAuthenticationOptions({
    rpID,
    allowCredentials,
    userVerification: 'required',
  });
  storeChallenge(`auth_${user.id}`, options.challenge);
  return options;
};

// ═══ AUTH — verify ═════════════════════════════════════════════════════════
exports.verifyAuthentication = async (user, body) => {
  const expectedChallenge = getChallenge(`auth_${user.id}`);
  if (!expectedChallenge) throw new Error('Challenge expired. Try again.');

  if (!user.credential_public_key || !user.credential_id) {
    throw new Error('No fingerprint registered for this account.');
  }

  const result = await verifyAuthenticationResponse({
    response:              body,
    expectedChallenge,
    expectedOrigin:        origin,
    expectedRPID:          rpID,
    authenticator: {
      credentialID:        Buffer.from(user.credential_id),
      credentialPublicKey: Buffer.from(user.credential_public_key),
      counter:             user.credential_counter || 0,
    },
  });

  if (!result.verified) throw new Error('Fingerprint not recognised.');
  clearChallenge(`auth_${user.id}`);
  return result.authenticationInfo;
};
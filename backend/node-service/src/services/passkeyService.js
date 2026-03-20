const { generateRegistrationOptions, verifyRegistrationResponse, generateAuthenticationOptions, verifyAuthenticationResponse } = require('@simplewebauthn/server');

// Relying Party Info (Your App Identity)
const rpName = 'ROASTMOI Arena';
const rpID = 'localhost'; // Use your domain in production
const origin = `http://${rpID}:3000`;

exports.getRegOptions = (user) => {
    return generateRegistrationOptions({
        rpName,
        rpID,
        userID: user.id.toString(),
        userName: user.username,
        attestationType: 'none',
        authenticatorSelection: { residentKey: 'preferred', userVerification: 'required' },
    });
};

exports.verifyReg = async (user, body, currentOptions) => {
    return await verifyRegistrationResponse({
        response: body,
        expectedChallenge: currentOptions.challenge,
        expectedOrigin: origin,
        expectedRPID: rpID,
    });
};
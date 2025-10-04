// wwwroot/js/biometric.js
// JavaScript interop for WebAuthn biometric authentication

window.biometricAuth = {
    async checkSupport() {
        if (!window.PublicKeyCredential) {
            return { success: false, message: "WebAuthn is not supported in this browser" };
        }

        const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
        if (!available) {
            return { success: false, message: "No biometric authenticator available on this device" };
        }

        return { success: true, message: "Biometric authentication is supported" };
    },

    async register(username) {
        try {
            const supportCheck = await this.checkSupport();
            if (!supportCheck.success) {
                return supportCheck;
            }

            // Generate random challenge
            const challenge = new Uint8Array(32);
            crypto.getRandomValues(challenge);

            // Generate random user ID
            const userId = new Uint8Array(16);
            crypto.getRandomValues(userId);

            const publicKeyCredentialCreationOptions = {
                challenge: challenge,
                rp: {
                    name: "Blazor Biometric App",
                    id: window.location.hostname
                },
                user: {
                    id: userId,
                    name: username,
                    displayName: username
                },
                pubKeyCredParams: [
                    { alg: -7, type: "public-key" },   // ES256
                    { alg: -257, type: "public-key" }  // RS256
                ],
                authenticatorSelection: {
                    authenticatorAttachment: "platform",
                    requireResidentKey: false,
                    userVerification: "required"
                },
                timeout: 60000,
                attestation: "none"
            };

            const credential = await navigator.credentials.create({
                publicKey: publicKeyCredentialCreationOptions
            });

            if (credential) {
                // Store credential ID for later use (in production, send to server)
                const credentialId = Array.from(new Uint8Array(credential.rawId))
                    .map(b => b.toString(16).padStart(2, '0'))
                    .join('');

                localStorage.setItem('biometric_credential_id', credentialId);

                return {
                    success: true,
                    message: "Registration successful",
                    credentialId: credentialId
                };
            }

            return { success: false, message: "Registration failed" };

        } catch (error) {
            if (error.name === 'NotAllowedError') {
                return { success: false, message: "Registration cancelled or not allowed" };
            } else if (error.name === 'InvalidStateError') {
                return { success: false, message: "Authenticator already registered" };
            }
            return { success: false, message: `Registration error: ${error.message}` };
        }
    },

    async authenticate() {
        try {
            const supportCheck = await this.checkSupport();
            if (!supportCheck.success) {
                return supportCheck;
            }

            // Generate random challenge
            const challenge = new Uint8Array(32);
            crypto.getRandomValues(challenge);

            const publicKeyCredentialRequestOptions = {
                challenge: challenge,
                timeout: 60000,
                userVerification: "required",
                rpId: window.location.hostname
            };

            const assertion = await navigator.credentials.get({
                publicKey: publicKeyCredentialRequestOptions
            });

            if (assertion) {
                const credentialId = Array.from(new Uint8Array(assertion.rawId))
                    .map(b => b.toString(16).padStart(2, '0'))
                    .join('');

                return {
                    success: true,
                    message: "Authentication successful",
                    credentialId: credentialId
                };
            }

            return { success: false, message: "Authentication failed" };

        } catch (error) {
            if (error.name === 'NotAllowedError') {
                return { success: false, message: "Authentication cancelled or not allowed" };
            }
            return { success: false, message: `Authentication error: ${error.message}` };
        }
    }
};
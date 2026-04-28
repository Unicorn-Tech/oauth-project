// pkce : proof key for code exchange
// Use Case : Google OAuth 2.0
// Step 1: Generate a random code verifier
// Step 2: Generate a code challenge
// Step 3: Exchange the code for an access token
// Step 4: Get the user profile
// Step 5: Sign the user in
// Step 6: Redirect the user to the home page

const crypto = require("crypto");

function generateCodeVerifier() {
  return crypto.randomBytes(32).toString("hex");
}

function generateCodeChallenge(verifier) {
  return crypto
    .createHash("sha256")
    .update(verifier)
    .digest("base64url");
}

module.exports = {
  generateCodeVerifier,
  generateCodeChallenge,
};

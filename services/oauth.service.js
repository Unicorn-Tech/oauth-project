// oauth.service.js : OAuth 2.0 service
// Use Case : Google OAuth 2.0
// Step 1: Get the access token
// Step 2: Get the user profile
// Step 3: Sign the user in
// Step 4: Redirect the user to the home page

const axios = require("axios");
const env = require("../config/env");

async function getAccessToken(code, codeVerifier) {
  const body = new URLSearchParams({
    client_id: env.CLIENT_ID,
    client_secret: env.CLIENT_SECRET,
    code,
    redirect_uri: env.REDIRECT_URI,
    grant_type: "authorization_code",
    code_verifier: codeVerifier,
  });

  const response = await axios.post(env.TOKEN_URL, body.toString(), {
    headers: {
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });

  return response.data;
}

async function getUserProfile(accessToken) {
  const response = await axios.get(env.USER_URL, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  return response.data;
}

module.exports = {
  getAccessToken,
  getUserProfile,
};

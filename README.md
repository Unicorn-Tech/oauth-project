### oAuth 2.0 Register Application

1. Navigate to OAuth Clients
2. Open Google Cloud Console
3. Select your project (e.g., oauth-project)
4. Go to: Google Auth Platform → Clients
5. Create OAuth Client
6. Click + Create client
7. Choose: Application Type → Web Application
8. Provide a name (e.g., oauth-project)

<p align="center">
  <img src="assets/oauth-register-application.jpeg" alt="oauth-register-application" width="800px" />
</p>



### oAuth 2.0 configure
1. 🔐 Google OAuth Setup (Local Development)

Follow these steps to configure Google OAuth for this project.

2. Create Project in Google Cloud and Go to: https://console.cloud.google.com

3. Create a new project (e.g., oauth-project)
4. Select the project
  1. Configure OAuth Consent Screen
  2. Navigate to Google Auth Platform → Audience

5. Create OAuth Client
6. Go to Clients → Create Client
7. Choose: Application Type → Web Application

<p align="center">
  <img src="assets/oauth-register-application.jpeg" alt="oauth-configuration" width="800px" />
</p>


### oAuth 2.0 Postman signup
<p align="center">
  <img src="assets/postman-signup.jpeg" alt="postman-signup" width="800px" />
</p>

### oAuth 2.0 Postman signin
<p align="center">
  <img src="assets/postman-signin.jpeg" alt="postman-signin" width="800px" />
</p>


### oAuth 2.0 Postman auth google login 
<p align="center">
  <img src="assets/auth-google-login.jpeg" alt="auth-google-login" width="800px" />
</p>

# oauth-project

Express authentication demo with:

- **Local auth**: `signup` / `login` with email + password (hashed with bcrypt) → returns **JWT**
- **Google OAuth 2.0** login using **Authorization Code + PKCE** → returns **JWT**
- **MySQL** persistence via **Sequelize**

This project is intentionally small and interview-friendly: it shows the common OAuth/OIDC flow pieces (redirects, state, PKCE, callback exchange, profile fetch) plus basic JWT-based APIs.

## Requirements

- Node.js + npm
- MySQL (local or remote)
- A Google Cloud OAuth Client (for Google login)

## Project structure (high level)

- `app.js`: Express app + DB init + route wiring
- `routes/auth.routes.js`: auth routes
- `controllers/auth.controller.js`: local auth + Google PKCE flow handlers
- `services/oauth.service.js`: calls Google token endpoint + userinfo endpoint
- `models/`: Sequelize models (`User`)
- `utils/jwt.js`: sign/verify access tokens
- `utils/pkce.js`: generate PKCE verifier/challenge

## Setup (local)

1. Ensure **MySQL** is running and credentials are known.
2. Create a `.env` file (see variables below).
3. Install dependencies:

```bash
npm install
```

4. Start the server:

```bash
npm run dev
```

On first start, the app will attempt to **auto-create** the database named in `DB_NAME` (if missing) and then create the `users` table.

## Environment variables (`.env`)

Do **not** commit real secrets. Keep `.env` local.

### Server

- `NODE_ENV`: `development` (default) or `production`
- `PORT`: server port (default `3000`)
- `BASE_URL`: e.g. `http://localhost:3000` (used as your app base URL)

### Database (MySQL)

- `DB_HOST`: e.g. `localhost`
- `DB_PORT`: `3306`
- `DB_NAME`: e.g. `oauth_project`
- `DB_USER`: e.g. `root`
- `DB_PASSWORD`: your MySQL password (empty if none)

### JWT

- `JWT_SECRET`: set a strong secret in real usage
- `JWT_EXPIRES_IN`: e.g. `1h`
- `JWT_ISSUER`: e.g. `oauth-project`
- `JWT_AUDIENCE`: e.g. `oauth-project`

### Cookies (for OAuth PKCE state)

- `COOKIE_SECURE`: `false` for local http; `true` for https production

### Google OAuth

- `CLIENT_ID`: from Google Cloud OAuth client
- `CLIENT_SECRET`: from Google Cloud OAuth client
- `REDIRECT_URI`: must match your backend callback route:
  - `http://localhost:3000/auth/google/callback`
- `AUTH_URL`: default Google auth endpoint
- `TOKEN_URL`: default Google token endpoint
- `USER_URL`: default Google userinfo endpoint

## Google Cloud Console setup (fixing `redirect_uri_mismatch`)

In **Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Client IDs → (your Web client)** configure:

- **Authorized JavaScript origins**:
  - `http://localhost:3000`
- **Authorized redirect URIs**:
  - `http://localhost:3000/auth/google/callback`

Important: the redirect URI must match **exactly** (scheme, host, port, path, and trailing slash).

## API Endpoints

Base path: `http://localhost:3000`

### Local auth

- `POST /auth/signup`
- `POST /auth/login`
- `GET /auth/me` (protected)

### Google OAuth (PKCE)

- `GET /auth/google/login` (redirects to Google)
- `GET /auth/google/callback` (Google redirects back here; returns JWT + user)

Backward-compatible aliases:

- `GET /auth/login/google`
- `GET /auth/callback`

## Testing with Postman

Import `postman_collection.json`.

### Local signup (example)

Request:

```bash
curl -i -X POST "http://localhost:3000/auth/signup" \
  -H "Content-Type: application/json" \
  --data '{"email":"test@example.com","password":"Password@123","name":"Test User"}'
```

Response: `201` with an `accessToken` and `user`.

### Protected endpoint `/auth/me`

```bash
curl -i "http://localhost:3000/auth/me" \
  -H "Authorization: Bearer <accessToken>"
```

### Google OAuth note (Postman vs browser)

`GET /auth/google/login` is a **redirect-based** flow and is easiest to test in a browser:

- Open: `http://localhost:3000/auth/google/login`

Postman can call redirect endpoints, but it’s not a full browser session; OAuth flows are usually best validated in a browser (redirects + cookies + consent UI).

## OAuth “Interview Notes” (0Auth / OAuth 2.0)

### OAuth 2.0 vs OpenID Connect (OIDC)

- **OAuth 2.0**: authorization framework (delegated access). The “thing you get” is typically an **access token** to call APIs.
- **OIDC**: identity layer on top of OAuth 2.0. Adds an **ID Token (JWT)** and a standard way to get user identity claims.
- In practice, “Sign in with Google” commonly uses **OIDC** (scopes like `openid email profile`), even if people casually call it “OAuth”.

### Core roles/terms

- **Resource Owner**: the user
- **Client**: your app
- **Authorization Server**: Google accounts
- **Resource Server**: Google API (userinfo) and/or your own APIs

### Authorization Code flow (with PKCE) — what happens

1. Client generates:
   - `state` (CSRF protection)
   - `code_verifier` (random secret)
   - `code_challenge` = `BASE64URL(SHA256(code_verifier))`
2. Client redirects user to Google `/auth` with:
   - `client_id`, `redirect_uri`, `response_type=code`, `scope`, `state`,
   - `code_challenge`, `code_challenge_method=S256`
3. Google redirects back to your `redirect_uri` with `code` + `state`
4. Backend validates `state`, then exchanges:
   - `code` + `code_verifier` → token endpoint → receives access token (and possibly id token)
5. Backend calls userinfo endpoint, upserts user, and issues **your app’s JWT**.

Why PKCE matters:(Proof Key for Code Exchange)
- It protects against authorization code interception/replay by binding the auth code exchange to the original client that knows the `code_verifier`.

### Redirect URI rules (common interview gotcha)

`redirect_uri_mismatch` means:
- Your request’s `redirect_uri` is **not identical** to one registered in Google Console.

Common mismatch causes:
- `http` vs `https`
- `localhost` vs `127.0.0.1`
- wrong port
- missing/wrong path
- trailing slash differences

### What is `state` and why do we need it?

- Prevents CSRF and “login CSRF” attacks by ensuring the callback is tied to the auth request your app initiated.
- Must be validated on callback (reject if missing/mismatch).

### Tokens: access token vs refresh token vs ID token

- **Access token**: short-lived token for calling APIs.
- **Refresh token**: used to obtain new access tokens without prompting the user again (usually only in some flows, and with consent).
- **ID token (OIDC)**:(OpenID Connect) JWT representing authentication and user identity claims (audience = your client).

This project returns a **JWT issued by this app** (`/auth/signup`, `/auth/login`, and Google callback) for calling this app’s protected endpoints like `/auth/me`.

### Cookie security notes (PKCE storage)

This demo stores `state` and `code_verifier` in **httpOnly cookies** for simplicity.

In production you would typically:
- Use a server-side session store (Redis) and rotate identifiers
- Ensure `secure: true` + `sameSite` appropriate for your deployment
- Consider additional anti-replay protections and stricter cookie scope

### Common OAuth errors and how to debug

- `redirect_uri_mismatch`: fix Google Console redirect URIs (exact match).
- `invalid_client`: wrong `CLIENT_ID` / `CLIENT_SECRET`, or using the wrong OAuth client type.
- `invalid_grant`: stale/used auth `code`, wrong `code_verifier`, clock skew, or redirect URI mismatch during token exchange.
- “Works in browser, fails in Postman”: redirects/cookies/consent flows are browser-native; verify with a real browser first.

# oauth-project

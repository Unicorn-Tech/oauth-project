require("dotenv").config();

module.exports = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT || 3000),

  // App
  BASE_URL: process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`,

  // JWT
  JWT_SECRET: process.env.JWT_SECRET || "dev_secret_change_me",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "1h",
  JWT_ISSUER: process.env.JWT_ISSUER || "oauth-project",
  JWT_AUDIENCE: process.env.JWT_AUDIENCE || "oauth-project",

  // DB (MySQL)
  DB_HOST: process.env.DB_HOST || "localhost",
  DB_PORT: Number(process.env.DB_PORT || 3306),
  DB_NAME: process.env.DB_NAME || "oauth_project",
  DB_USER: process.env.DB_USER || "root",
  DB_PASSWORD: process.env.DB_PASSWORD || "",

  // Cookies (for OAuth PKCE state)
  COOKIE_SECURE: (process.env.COOKIE_SECURE || "").toLowerCase() === "true",

  // Google OAuth
  CLIENT_ID: process.env.CLIENT_ID,
  CLIENT_SECRET: process.env.CLIENT_SECRET,
  REDIRECT_URI: process.env.REDIRECT_URI,
  AUTH_URL:
    process.env.AUTH_URL || "https://accounts.google.com/o/oauth2/v2/auth",
  TOKEN_URL: process.env.TOKEN_URL || "https://oauth2.googleapis.com/token",
  USER_URL:
    process.env.USER_URL || "https://www.googleapis.com/oauth2/v2/userinfo",
};

const { v4: uuidv4 } = require("uuid");
const bcrypt = require("bcryptjs");
const {
  generateCodeVerifier,
  generateCodeChallenge,
} = require("../utils/pkce");
const env = require("../config/env");
const oauthService = require("../services/oauth.service");
const { User } = require("../models");
const { signAccessToken } = require("../utils/jwt");

function sanitizeUser(user) {
  const { id, email, name, provider, googleId, createdAt, updatedAt } =
    user.toJSON();
  return { id, email, name, provider, googleId, createdAt, updatedAt };
}

// Step 1: Redirect to provider
exports.googleLogin = (req, res) => {
  const state = uuidv4();
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = generateCodeChallenge(codeVerifier);

  // Store in cookie (production: use Redis/session store)
  const cookieOptions = {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: "lax",
    maxAge: 10 * 60 * 1000,
  };
  res.cookie("oauth_state", state, cookieOptions);
  res.cookie("code_verifier", codeVerifier, cookieOptions);

  const url =
    `${env.AUTH_URL}?` +
    new URLSearchParams({
      client_id: env.CLIENT_ID,
      redirect_uri: env.REDIRECT_URI,
      response_type: "code",
      scope: "openid email profile",
      state,
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
      access_type: "offline",
      prompt: "consent",
    }).toString();

  res.redirect(url);
};

// Step 2: Callback
exports.googleCallback = async (req, res, next) => {
  try {
    const { code, state } = req.query;

    // Validate state
    if (state !== req.cookies.oauth_state) {
      return res.status(400).send("Invalid state");
    }

    const codeVerifier = req.cookies.code_verifier;

    const tokenData = await oauthService.getAccessToken(code, codeVerifier);

    const googleProfile = await oauthService.getUserProfile(
      tokenData.access_token
    );

    const email = googleProfile.email;
    const googleId = googleProfile.id;
    const name = googleProfile.name;

    let user = await User.findOne({ where: { email } });
    if (!user) {
      user = await User.create({
        email,
        name,
        provider: "google",
        googleId,
      });
    } else if (!user.googleId) {
      user.googleId = googleId;
      user.provider = user.provider || "google";
      if (!user.name && name) user.name = name;
      await user.save();
    }

    const accessToken = signAccessToken({
      sub: user.id,
      email: user.email,
      provider: user.provider,
    });

    // In production → store tokens securely (DB)
    res.json({
      message: "Google login successful",
      accessToken,
      user: sanitizeUser(user),
    });

  } catch (err) {
    next(err);
  }
};

exports.signup = async (req, res, next) => {
  try {
    const { email, password, name } = req.body || {};
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "email and password are required" });
    }
    if (String(password).length < 8) {
      return res.status(400).json({
        success: false,
        message: "password must be at least 8 characters",
      });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res
        .status(409)
        .json({ success: false, message: "email already exists" });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      email,
      name: name || null,
      provider: "local",
      passwordHash,
    });

    const accessToken = signAccessToken({
      sub: user.id,
      email: user.email,
      provider: user.provider,
    });

    return res.status(201).json({
      message: "Signup successful",
      accessToken,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "email and password are required" });
    }

    const user = await User.findOne({ where: { email } });
    if (!user || !user.passwordHash) {
      return res
        .status(401)
        .json({ success: false, message: "invalid credentials" });
    }

    const ok = await bcrypt.compare(String(password), user.passwordHash);
    if (!ok) {
      return res
        .status(401)
        .json({ success: false, message: "invalid credentials" });
    }

    const accessToken = signAccessToken({
      sub: user.id,
      email: user.email,
      provider: user.provider,
    });

    return res.json({
      message: "Login successful",
      accessToken,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

exports.me = async (req, res, next) => {
  try {
    const userId = req.user?.sub;
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};

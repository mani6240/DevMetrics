import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { env, getGithubOAuthConfigError, getGoogleOAuthConfigError } from "../config/env.js";
import { Recruiter } from "../models/Recruiter.js";
import { User } from "../models/User.js";
import { githubOAuthUrl, exchangeCodeForToken, fetchGithubProfile } from "../services/github/githubApi.service.js";
import { exchangeCodeForGoogleToken, fetchGoogleProfile, googleOAuthUrl } from "../services/google/googleApi.service.js";
import { syncGithubData } from "../services/github/githubSync.service.js";
import { created, fail, ok } from "../utils/response.js";

const signToken = (user) =>
  jwt.sign({ id: user._id, username: user.username, role: user.role }, env.jwtSecret, {
    expiresIn: "7d"
  });

const buildAuthState = (payload) =>
  jwt.sign(payload, env.jwtSecret, {
    expiresIn: "10m"
  });

const localhostClientOriginPattern = /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/i;
const configuredClientUrl = (() => {
  try {
    return new URL(env.clientUrl);
  } catch {
    return null;
  }
})();

const resolveClientOrigin = (candidate) => {
  if (!candidate) {
    return env.clientUrl;
  }

  try {
    const candidateUrl = new URL(candidate);
    const isConfiguredOrigin = configuredClientUrl ? candidateUrl.origin === configuredClientUrl.origin : false;
    const isLocalhostOrigin = localhostClientOriginPattern.test(candidateUrl.origin);

    if (!isConfiguredOrigin && !isLocalhostOrigin) {
      return env.clientUrl;
    }

    candidateUrl.search = "";
    candidateUrl.hash = "";
    candidateUrl.pathname = candidateUrl.pathname && candidateUrl.pathname !== "/" ? candidateUrl.pathname : "/";

    if (!candidateUrl.pathname.endsWith("/")) {
      candidateUrl.pathname = `${candidateUrl.pathname}/`;
    }

    return candidateUrl.toString();
  } catch {
    return env.clientUrl;
  }
};

const ensureDatabaseAvailable = (res) => {
  if (mongoose.connection.readyState !== 1) {
    fail(res, 503, "Database unavailable. Start MongoDB and try again.");
    return false;
  }

  return true;
};

const mergeAuthProviders = (user, nextProviders = {}) => ({
  local: Boolean(nextProviders.local ?? user?.authProviders?.local ?? user?.passwordHash),
  github: Boolean(nextProviders.github ?? user?.authProviders?.github),
  google: Boolean(nextProviders.google ?? user?.authProviders?.google)
});

const normalizeUsernameCandidate = (value = "") =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 20);

const buildUniqueUsername = async (...candidates) => {
  const fallbackBase = "recruiter";
  const baseCandidates = candidates
    .map((candidate) => normalizeUsernameCandidate(candidate || ""))
    .filter(Boolean);

  const base = baseCandidates[0] || fallbackBase;

  for (let index = 0; index < 100; index += 1) {
    const suffix = index === 0 ? "" : String(index + 1);
    const trimmedBase = base.slice(0, Math.max(3, 20 - suffix.length));
    const username = `${trimmedBase}${suffix}`;
    const existingUser = await User.findOne({ username });

    if (!existingUser) {
      return username;
    }
  }

  return `recruiter_${Date.now().toString().slice(-6)}`;
};

const sanitizeUser = (user) => ({
  id: user._id,
  username: user.username,
  name: user.name,
  email: user.email,
  role: user.role,
  avatarUrl: user.avatarUrl,
  bio: user.bio,
  headline: user.headline,
  availabilityStatus: user.availabilityStatus,
  preferredRole: user.preferredRole,
  yearsOfExperience: user.yearsOfExperience,
  company: user.company,
  location: user.location,
  blog: user.blog,
  portfolioUrl: user.portfolioUrl,
  linkedinUrl: user.linkedinUrl,
  resumeUrl: user.resumeUrl,
  followers: user.followers,
  following: user.following,
  publicRepos: user.publicRepos,
  authProviders: user.authProviders,
  visibility: user.visibility,
  stats: user.stats,
  skillProfile: user.skillProfile,
  lastGithubSyncAt: user.lastGithubSyncAt
});

const buildClientAuthRedirect = (params = {}, clientOrigin = env.clientUrl) => {
  const redirectUrl = new URL("auth/callback", resolveClientOrigin(clientOrigin));

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      redirectUrl.searchParams.set(key, String(value));
    }
  });

  return redirectUrl.toString();
};

const redirectAuthFailure = (res, message, mode = "login", clientOrigin = env.clientUrl) =>
  res.redirect(
    buildClientAuthRedirect({
      error: message,
      mode
    }, clientOrigin)
  );

const parseAuthState = (state) => {
  if (!state) {
    return { action: "auth", role: "developer", mode: "login", clientOrigin: env.clientUrl };
  }

  try {
    const parsed = jwt.verify(state, env.jwtSecret);
    return {
      action: parsed.action === "connect" ? "connect" : "auth",
      role: parsed.role === "recruiter" ? "recruiter" : "developer",
      mode:
        parsed.mode === "register"
          ? "register"
          : parsed.mode === "connect"
            ? "connect"
            : "login",
      userId: parsed.userId || null,
      clientOrigin: resolveClientOrigin(parsed.clientOrigin)
    };
  } catch {
    // Fall back to the legacy base64-encoded state during in-flight upgrades.
  }

  try {
    const parsed = JSON.parse(Buffer.from(state, "base64url").toString("utf8"));
    return {
      action: "auth",
      role: parsed.role === "recruiter" ? "recruiter" : "developer",
      mode: parsed.mode === "register" ? "register" : "login",
      clientOrigin: resolveClientOrigin(parsed.clientOrigin)
    };
  } catch {
    return { action: "auth", role: "developer", mode: "login", clientOrigin: env.clientUrl };
  }
};

const ensureRecruiterProfile = async (user) => {
  if (user.role !== "recruiter") return;

  await Recruiter.findOneAndUpdate(
    { userId: user._id },
    {
      userId: user._id,
      companyName: user.company || "",
      designation: "Recruiter"
    },
    { upsert: true, new: true }
  );
};

export const githubAuth = (req, res) => {
  const githubConfigError = getGithubOAuthConfigError();
  if (githubConfigError) {
    return fail(res, 503, githubConfigError);
  }

  if (req.query.role === "recruiter") {
    return fail(res, 403, "GitHub sign-in is only available for developer accounts.");
  }

  const role = req.query.role === "recruiter" ? "recruiter" : "developer";
  const mode = req.query.mode === "register" ? "register" : "login";
  const clientOrigin = resolveClientOrigin(req.query.clientOrigin);
  const state = buildAuthState({ action: "auth", role, mode, clientOrigin, provider: "github" });
  res.redirect(githubOAuthUrl(state));
};

export const googleAuth = (req, res) => {
  const googleConfigError = getGoogleOAuthConfigError();
  if (googleConfigError) {
    return fail(res, 503, googleConfigError);
  }

  const mode = req.query.mode === "register" ? "register" : "login";
  const clientOrigin = resolveClientOrigin(req.query.clientOrigin);
  const state = buildAuthState({
    action: "auth",
    role: "recruiter",
    mode,
    clientOrigin,
    provider: "google"
  });

  res.redirect(googleOAuthUrl(state));
};

export const githubConnectUrl = async (req, res, next) => {
  try {
    if (!ensureDatabaseAvailable(res)) return;

    const githubConfigError = getGithubOAuthConfigError();
    if (githubConfigError) {
      return fail(res, 503, githubConfigError);
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return fail(res, 404, "User not found");
    }

    if (user.role !== "developer") {
      return fail(res, 403, "GitHub sync is only available for developer accounts.");
    }

    const clientOrigin = resolveClientOrigin(req.body?.clientOrigin || req.headers.origin);
    const state = buildAuthState({
      action: "connect",
      mode: "connect",
      role: user.role,
      userId: user._id.toString(),
      clientOrigin,
      provider: "github"
    });

    return ok(res, { url: githubOAuthUrl(state) }, "GitHub connection initialized");
  } catch (error) {
    return next(error);
  }
};

export const githubCallback = async (req, res, next) => {
  const githubState = parseAuthState(req.query.state);
  const clientOrigin = resolveClientOrigin(githubState.clientOrigin);

  try {
    const { code } = req.query;

    if (!code) {
      return redirectAuthFailure(res, "Missing GitHub authorization code.", githubState.mode, clientOrigin);
    }

    if (githubState.action !== "connect" && githubState.role !== "developer") {
      return redirectAuthFailure(
        res,
        "GitHub sign-in is only available for developer accounts.",
        githubState.mode,
        clientOrigin
      );
    }

    const accessToken = await exchangeCodeForToken(code);
    const profile = await fetchGithubProfile(accessToken);
    const githubId = String(profile.id);
    const existingGithubUser = await User.findOne({ githubId });

    if (existingGithubUser && existingGithubUser.role !== "developer") {
      return redirectAuthFailure(
        res,
        "GitHub sign-in is no longer available for recruiter accounts. Use email/password or Google instead.",
        githubState.mode,
        clientOrigin
      );
    }

    let user = existingGithubUser;
    let isNewUser = false;
    const isConnectFlow = githubState.action === "connect";

    if (isConnectFlow) {
      if (!githubState.userId) {
        return redirectAuthFailure(res, "Your GitHub link session expired. Please try again.", "connect", clientOrigin);
      }

      user = await User.findById(githubState.userId);
      if (!user) {
        return redirectAuthFailure(res, "Sign in again before connecting GitHub.", "connect", clientOrigin);
      }

      if (existingGithubUser && existingGithubUser._id.toString() !== user._id.toString()) {
        return redirectAuthFailure(
          res,
          "This GitHub account is already linked to another DevMetrics user.",
          "connect",
          clientOrigin
        );
      }

      user.githubId = githubId;
      user.githubAccessToken = accessToken;
      user.authProviders = mergeAuthProviders(user, {
        github: true
      });
      await user.save();
    }

    if (!user) {
      const normalizedEmail = profile.email?.trim().toLowerCase();
      const normalizedGithubUsername = profile.login?.trim().toLowerCase();
      const matchingLocalUser = await User.findOne({
        $or: [
          ...(normalizedEmail ? [{ email: normalizedEmail }] : []),
          ...(normalizedGithubUsername ? [{ username: normalizedGithubUsername }, { username: profile.login }] : [])
        ]
      });

      if (matchingLocalUser) {
        return redirectAuthFailure(
          res,
          "An existing DevMetrics account matches this GitHub profile. Sign in first, then connect GitHub from Settings.",
          githubState.mode,
          clientOrigin
        );
      }

      user = await User.create({
        githubId,
        username: profile.login,
        name: profile.name,
        email: profile.email,
        role: githubState.role,
        avatarUrl: profile.avatar_url,
        bio: profile.bio,
        company: profile.company,
        location: profile.location,
        blog: profile.blog,
        followers: profile.followers,
        following: profile.following,
        publicRepos: profile.public_repos,
        githubAccessToken: accessToken,
        authProviders: {
          github: true,
          local: false,
          google: false
        }
      });
      isNewUser = true;
    } else if (!isConnectFlow) {
      user.githubAccessToken = accessToken;
      user.authProviders = mergeAuthProviders(user, {
        github: true
      });
      await user.save();
    }

    await ensureRecruiterProfile(user);

    if (user.role === "developer") {
      await syncGithubData(user._id, accessToken);
    }

    const token = signToken(user);
    return res.redirect(
      buildClientAuthRedirect({
        token,
        role: user.role,
        mode: isConnectFlow ? "connect" : githubState.mode,
        provider: "github",
        isNew: isNewUser ? "true" : undefined,
        linked: isConnectFlow ? "true" : undefined
      }, clientOrigin)
    );
  } catch (error) {
    return redirectAuthFailure(
      res,
      error.message || "GitHub authentication failed.",
      githubState.mode,
      clientOrigin
    );
  }
};

export const googleCallback = async (req, res) => {
  const googleState = parseAuthState(req.query.state);
  const clientOrigin = resolveClientOrigin(googleState.clientOrigin);

  try {
    const { code } = req.query;

    if (!code) {
      return redirectAuthFailure(res, "Missing Google authorization code.", googleState.mode, clientOrigin);
    }

    const accessToken = await exchangeCodeForGoogleToken(code);
    const profile = await fetchGoogleProfile(accessToken);
    const googleId = String(profile.sub || "");
    const normalizedEmail = profile.email?.trim().toLowerCase();

    if (!googleId || !normalizedEmail) {
      return redirectAuthFailure(res, "Google account details are incomplete.", googleState.mode, clientOrigin);
    }

    const existingGoogleUser = await User.findOne({ googleId });

    if (existingGoogleUser && existingGoogleUser.role !== "recruiter") {
      return redirectAuthFailure(
        res,
        "Google sign-in is only available for recruiter accounts.",
        googleState.mode,
        clientOrigin
      );
    }

    let user = existingGoogleUser;
    let isNewUser = false;

    if (!user) {
      const matchingUser = await User.findOne({ email: normalizedEmail });

      if (matchingUser && matchingUser.role !== "recruiter") {
        return redirectAuthFailure(
          res,
          "This email is already used by a developer account. Use a separate recruiter email for Google sign-in.",
          googleState.mode,
          clientOrigin
        );
      }

      if (matchingUser) {
        user = matchingUser;
        user.googleId = googleId;
        user.avatarUrl = user.avatarUrl || profile.picture;
        user.name = user.name || profile.name;
        user.authProviders = mergeAuthProviders(user, {
          google: true
        });
        await user.save();
      } else {
        const username = await buildUniqueUsername(
          normalizedEmail.split("@")[0],
          profile.name,
          `recruiter_${normalizedEmail.split("@")[0]}`
        );

        user = await User.create({
          googleId,
          username,
          name: profile.name,
          email: normalizedEmail,
          role: "recruiter",
          avatarUrl: profile.picture,
          authProviders: {
            local: false,
            github: false,
            google: true
          }
        });
        isNewUser = true;
      }
    } else {
      user.authProviders = mergeAuthProviders(user, {
        google: true
      });
      user.avatarUrl = user.avatarUrl || profile.picture;
      user.name = user.name || profile.name;
      await user.save();
    }

    await ensureRecruiterProfile(user);

    const token = signToken(user);
    return res.redirect(
      buildClientAuthRedirect(
        {
          token,
          role: user.role,
          mode: googleState.mode,
          provider: "google",
          isNew: isNewUser ? "true" : undefined
        },
        clientOrigin
      )
    );
  } catch (error) {
    return redirectAuthFailure(
      res,
      error.message || "Google authentication failed.",
      googleState.mode,
      clientOrigin
    );
  }
};

export const register = async (req, res, next) => {
  try {
    if (!ensureDatabaseAvailable(res)) return;

    const { name, email, username, password, role = "developer", companyName, designation } = req.body;

    if (!name || !email || !username || !password) {
      return fail(res, 400, "Name, email, username, and password are required");
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username.trim().toLowerCase();
    const normalizedRole = role === "recruiter" ? "recruiter" : "developer";

    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }]
    });

    if (existingUser) {
      return fail(res, 409, "User with that email or username already exists");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      username: normalizedUsername,
      passwordHash,
      role: normalizedRole,
      authProviders: {
        local: true,
        github: false,
        google: false
      }
    });

    if (normalizedRole === "recruiter") {
      await Recruiter.create({
        userId: user._id,
        companyName: companyName || "",
        designation: designation || "Recruiter"
      });
    }

    const token = signToken(user);
    created(res, { token, user: sanitizeUser(user) }, "Registration successful");
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    if (!ensureDatabaseAvailable(res)) return;

    const { emailOrUsername, password } = req.body;

    if (!emailOrUsername || !password) {
      return fail(res, 400, "Email/username and password are required");
    }

    const identifier = emailOrUsername.trim().toLowerCase();
    const user = await User.findOne({
      $or: [{ email: identifier }, { username: identifier }]
    });

    if (!user || !user.passwordHash) {
      return fail(res, 401, "Invalid credentials");
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return fail(res, 401, "Invalid credentials");
    }

    const token = signToken(user);
    ok(res, { token, user: sanitizeUser(user) }, "Login successful");
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (req, res, next) => {
  try {
    if (!ensureDatabaseAvailable(res)) return;

    const user = await User.findById(req.user.id).select("-githubAccessToken");
    if (!user) {
      return fail(res, 404, "User not found");
    }
    return ok(res, sanitizeUser(user));
  } catch (error) {
    next(error);
  }
};

export const logout = (_req, res) => ok(res, null, "Logged out");

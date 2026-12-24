import crypto from "crypto";
import User from "../models/User.js";
import { isDBConnected } from "../config/db.js";

const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString("hex");

function getAuthSecret() {
  if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16) {
    return process.env.AUTH_SECRET;
  }
  if (process.env.ADMIN_KEY && process.env.ADMIN_KEY !== "change-this-strong-secret-key") {
    return crypto.createHash("sha256").update(process.env.ADMIN_KEY + ":hackastra-auth").digest("hex");
  }
  return EPHEMERAL_DEV_SECRET;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, keyHex] = storedHash.split(":");
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(String(password), salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function base64UrlEncode(str) {
  return Buffer.from(str, "utf8").toString("base64url");
}

function base64UrlDecode(str) {
  return Buffer.from(str, "base64url").toString("utf8");
}

export function signAuthToken(userId, ttlSeconds = 60 * 60 * 24 * 14) {
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: String(userId),
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    })
  );
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(`${header}.${payload}`)
    .digest("base64url");
  return `${header}.${payload}.${sig}`;
}

export function verifyAuthToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, payload, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getAuthSecret())
    .update(`${header}.${payload}`)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const decoded = JSON.parse(base64UrlDecode(payload));
    if (!decoded?.sub || (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000))) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export async function requireAuth(req, res, next) {
  if (!isDBConnected()) {
    return res.status(503).json({
      error: "Database is offline. Connect MongoDB (MONGO_URI in server/.env) to authenticate participants.",
    });
  }
  const authHeader = req.header("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const decoded = verifyAuthToken(token);
  if (!decoded) {
    return res.status(401).json({ error: "Please sign in to access your participant pass." });
  }
  try {
    const user = await User.findById(decoded.sub).exec();
    if (!user) {
      return res.status(401).json({ error: "Account not found. Please sign in again." });
    }
    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

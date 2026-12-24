import { Router } from "express";
import { isDBConnected } from "../config/db.js";
import User from "../models/User.js";
import Team from "../models/Team.js";
import {
  hashPassword,
  verifyPassword,
  signAuthToken,
  requireAuth,
} from "../middleware/auth.js";

const router = Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function serializeParticipant(userDoc) {
  const user = {
    id: String(userDoc._id),
    name: userDoc.name,
    email: userDoc.email,
    registered: Boolean(userDoc.registered),
    participantId: userDoc.participantId || null,
    verificationCode: userDoc.verificationCode || null,
    registeredAt: userDoc.registeredAt || null,
    college: userDoc.college || "",
    phone: userDoc.phone || "",
    yearOfStudy: userDoc.yearOfStudy || "",
    branch: userDoc.branch || "",
    trackInterest: userDoc.trackInterest || "",
    teamId: userDoc.teamId ? String(userDoc.teamId) : null,
  };

  let team = null;
  if (userDoc.teamId) {
    const teamDoc = await Team.findById(userDoc.teamId)
      .populate("leaderId", "name participantId college")
      .populate("members", "name participantId college yearOfStudy")
      .lean();
    if (teamDoc) {
      team = {
        id: String(teamDoc._id),
        teamId: teamDoc.teamId,
        name: teamDoc.name,
        inviteCode: teamDoc.inviteCode,
        track: teamDoc.track,
        maxMembers: teamDoc.maxMembers || 4,
        isLeader: String(teamDoc.leaderId?._id || teamDoc.leaderId) === String(userDoc._id),
        leader: teamDoc.leaderId
          ? {
              id: String(teamDoc.leaderId._id),
              name: teamDoc.leaderId.name,
              participantId: teamDoc.leaderId.participantId || "",
            }
          : null,
        members: (teamDoc.members || []).map((m) => ({
          id: String(m._id),
          name: m.name,
          participantId: m.participantId || "",
          college: m.college || "",
          yearOfStudy: m.yearOfStudy || "",
          isLeader: String(m._id) === String(teamDoc.leaderId?._id || teamDoc.leaderId),
        })),
        createdAt: teamDoc.createdAt,
      };
    }
  }

  return { user, team };
}

router.post("/signup", async (req, res, next) => {
  try {
    if (!isDBConnected()) {
      return res.status(503).json({
        error: "Database is offline. Connect MongoDB (MONGO_URI in server/.env) to create participant accounts.",
      });
    }

    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (name.length < 2) {
      return res.status(400).json({ error: "Please enter your full name." });
    }
    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters long." });
    }

    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return res.status(409).json({ error: "An account with this email already exists. Try signing in." });
    }

    const created = await User.create({
      name,
      email,
      passwordHash: hashPassword(password),
    });

    const token = signAuthToken(created._id);
    const data = await serializeParticipant(created);
    return res.status(201).json({ ok: true, token, ...data });
  } catch (err) {
    return next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    if (!isDBConnected()) {
      return res.status(503).json({
        error: "Database is offline. Connect MongoDB (MONGO_URI in server/.env) to sign in.",
      });
    }

    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!EMAIL_RE.test(email) || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const userDoc = await User.findOne({ email }).select("+passwordHash");
    if (!userDoc || !verifyPassword(password, userDoc.passwordHash)) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const token = signAuthToken(userDoc._id);
    const data = await serializeParticipant(userDoc);
    return res.json({ ok: true, token, ...data });
  } catch (err) {
    return next(err);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const data = await serializeParticipant(req.user);
    return res.json({ ok: true, ...data });
  } catch (err) {
    return next(err);
  }
});

export default router;

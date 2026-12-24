import crypto from "crypto";
import { Router } from "express";
import { isDBConnected } from "../config/db.js";
import User from "../models/User.js";
import Team from "../models/Team.js";
import { requireAuth } from "../middleware/auth.js";
import { serializeParticipant } from "./auth.js";

const router = Router();

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // avoids confusing O/0/I/1

function randomCode(length = 6) {
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += CODE_CHARS[bytes[i] % CODE_CHARS.length];
  }
  return out;
}

async function generateUniqueParticipantId() {
  for (let i = 0; i < 8; i++) {
    const id = `HA1-27-${randomCode(6)}`;
    const exists = await User.exists({ participantId: id });
    if (!exists) return id;
  }
  return `HA1-27-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

async function generateUniqueVerificationCode() {
  for (let i = 0; i < 8; i++) {
    const code = `HAV-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
    const exists = await User.exists({ verificationCode: code });
    if (!exists) return code;
  }
  return `HAV-${crypto.randomBytes(8).toString("hex").toUpperCase()}`;
}

async function generateUniqueTeamCode() {
  for (let i = 0; i < 8; i++) {
    const inviteCode = randomCode(6);
    const teamId = `HAT-${randomCode(4)}`;
    const exists = await Team.exists({ $or: [{ inviteCode }, { teamId }] });
    if (!exists) return { teamId, inviteCode };
  }
  const suffix = Date.now().toString(36).toUpperCase().slice(-4);
  return { teamId: `HAT-${suffix}`, inviteCode: randomCode(6) };
}

/* State 1 -> State 2: Complete Event Registration */
router.post("/register", requireAuth, async (req, res, next) => {
  try {
    const user = req.user;
    if (user.registered && user.participantId) {
      const data = await serializeParticipant(user);
      return res.json({ ok: true, message: "You are already registered for HackAstra 1.0.", ...data });
    }

    const college = String(req.body?.college || "").trim();
    const phone = String(req.body?.phone || "").trim();
    const yearOfStudy = String(req.body?.yearOfStudy || "").trim();
    const branch = String(req.body?.branch || "").trim();
    const trackInterest = String(req.body?.trackInterest || "Open Innovation").trim();
    const agreeConduct = Boolean(req.body?.agreeConduct);

    if (!college || !phone || !yearOfStudy || !branch) {
      return res.status(400).json({ error: "College, phone, year of study, and branch are required." });
    }
    if (!agreeConduct) {
      return res.status(400).json({ error: "Please agree to the HackAstra 1.0 Code of Conduct & Rules." });
    }

    user.college = college;
    user.phone = phone;
    user.yearOfStudy = yearOfStudy;
    user.branch = branch;
    user.trackInterest = trackInterest;
    user.registered = true;
    user.registeredAt = new Date();
    user.participantId = await generateUniqueParticipantId();
    user.verificationCode = await generateUniqueVerificationCode();

    await user.save();
    const data = await serializeParticipant(user);
    return res.status(201).json({
      ok: true,
      message: "Registration confirmed! Your official HackAstra 1.0 Pass is ready.",
      ...data,
    });
  } catch (err) {
    return next(err);
  }
});

/* State 2 -> State 3: Create Team */
router.post("/teams/create", requireAuth, async (req, res, next) => {
  try {
    const user = req.user;
    if (!user.registered) {
      return res.status(400).json({ error: "Complete your registration before creating a team." });
    }
    if (user.teamId) {
      return res.status(409).json({ error: "You are already part of a team. Leave it first to create a new one." });
    }

    const name = String(req.body?.name || "").trim();
    const track = String(req.body?.track || user.trackInterest || "Open Innovation").trim();

    if (name.length < 2) {
      return res.status(400).json({ error: "Team name must be at least 2 characters." });
    }

    const { teamId, inviteCode } = await generateUniqueTeamCode();
    const team = await Team.create({
      teamId,
      name,
      inviteCode,
      track,
      leaderId: user._id,
      members: [user._id],
      maxMembers: 4,
    });

    user.teamId = team._id;
    await user.save();

    const data = await serializeParticipant(user);
    return res.status(201).json({
      ok: true,
      message: `Team "${team.name}" created! Share invite code ${team.inviteCode} with teammates.`,
      ...data,
    });
  } catch (err) {
    return next(err);
  }
});

/* State 2 -> State 3: Join Team by Invite Code or Team ID */
router.post("/teams/join", requireAuth, async (req, res, next) => {
  try {
    const user = req.user;
    if (!user.registered) {
      return res.status(400).json({ error: "Complete your registration before joining a team." });
    }
    if (user.teamId) {
      return res.status(409).json({ error: "You are already in a team." });
    }

    const code = String(req.body?.code || "").trim().toUpperCase();
    if (!code) {
      return res.status(400).json({ error: "Enter a team invite code or Team ID." });
    }

    const team = await Team.findOne({ $or: [{ inviteCode: code }, { teamId: code }] });
    if (!team) {
      return res.status(404).json({ error: "No team found matching that invite code or Team ID." });
    }

    const alreadyIn = team.members.some((m) => String(m) === String(user._id));
    if (!alreadyIn) {
      if (team.members.length >= (team.maxMembers || 4)) {
        return res.status(400).json({ error: `Team "${team.name}" is already full (max ${team.maxMembers || 4} members).` });
      }
      team.members.push(user._id);
      await team.save();
    }

    user.teamId = team._id;
    await user.save();

    const data = await serializeParticipant(user);
    return res.json({
      ok: true,
      message: `Joined team "${team.name}"! Your pass is now updated.`,
      ...data,
    });
  } catch (err) {
    return next(err);
  }
});

/* State 3 -> State 2: Leave Team */
router.post("/teams/leave", requireAuth, async (req, res, next) => {
  try {
    const user = req.user;
    if (!user.teamId) {
      return res.status(400).json({ error: "You are not currently in a team." });
    }

    const team = await Team.findById(user.teamId);
    if (team) {
      team.members = team.members.filter((m) => String(m) !== String(user._id));
      if (team.members.length === 0) {
        await Team.findByIdAndDelete(team._id);
      } else {
        if (String(team.leaderId) === String(user._id)) {
          team.leaderId = team.members[0];
        }
        await team.save();
      }
    }

    user.teamId = null;
    await user.save();

    const data = await serializeParticipant(user);
    return res.json({ ok: true, message: "You left the team.", ...data });
  } catch (err) {
    return next(err);
  }
});

/* PUBLIC QR Verification Endpoint (safe fields ONLY — never leaks email/phone/password) */
router.get("/verify/:code", async (req, res, next) => {
  try {
    if (!isDBConnected()) {
      return res.status(503).json({
        valid: false,
        error: "Verification database is currently offline. Please try again shortly.",
      });
    }

    const raw = String(req.params.code || "").trim().toUpperCase();
    if (!raw) {
      return res.status(400).json({ valid: false, error: "Verification code is required." });
    }

    const user = await User.findOne({
      registered: true,
      $or: [{ verificationCode: raw }, { participantId: raw }],
    }).lean();

    if (!user) {
      return res.status(404).json({
        valid: false,
        error: "No verified HackAstra 1.0 participant pass matches this code.",
      });
    }

    let teamInfo = null;
    if (user.teamId) {
      const team = await Team.findById(user.teamId)
        .populate("leaderId", "name")
        .lean();
      if (team) {
        teamInfo = {
          name: team.name,
          teamId: team.teamId,
          track: team.track,
          memberCount: (team.members || []).length,
          maxMembers: team.maxMembers || 4,
          leaderName: team.leaderId?.name || "",
          isLeader: String(team.leaderId?._id || team.leaderId) === String(user._id),
        };
      }
    }

    return res.json({
      valid: true,
      pass: {
        name: user.name,
        participantId: user.participantId,
        verificationCode: user.verificationCode,
        status: teamInfo ? "Team Joined" : "Registered",
        registeredAt: user.registeredAt,
        college: user.college,
        yearOfStudy: user.yearOfStudy,
        branch: user.branch,
        team: teamInfo,
        eventName: "HackAstra 1.0 — Kurukshetra of Code",
        eventDate: "26–27 Feb 2027",
        venue: "GL Bajaj Group of Institutions, Mathura",
      },
    });
  } catch (err) {
    return next(err);
  }
});

export default router;

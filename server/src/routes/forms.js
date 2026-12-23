import { Router } from "express";
import { isDBConnected } from "../config/db.js";
import Waitlist from "../models/Waitlist.js";
import SponsorInquiry from "../models/SponsorInquiry.js";
import ContactMessage from "../models/ContactMessage.js";

const router = Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ensureDB(res) {
  if (!isDBConnected()) {
    res.status(503).json({
      error: "Database is currently offline. Start MongoDB or configure MONGO_URI in server/.env to save submissions.",
    });
    return false;
  }
  return true;
}

router.post("/waitlist", async (req, res, next) => {
  try {
    if (!ensureDB(res)) return;
    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const college = String(req.body?.college || "").trim();

    if (!name || !EMAIL_RE.test(email)) {
      return res.status(400).json({ error: "Please provide a valid name and email address." });
    }

    const existing = await Waitlist.findOne({ email }).lean();
    if (existing) {
      return res.status(200).json({ ok: true, alreadyRegistered: true, message: "You're already on the launch alert list!" });
    }

    const doc = await Waitlist.create({ name, email, college });
    return res.status(201).json({ ok: true, id: doc._id, message: "You're on the HackAstra 1.0 launch alert list!" });
  } catch (err) {
    return next(err);
  }
});

router.post("/sponsors/inquire", async (req, res, next) => {
  try {
    if (!ensureDB(res)) return;
    const name = String(req.body?.name || "").trim();
    const company = String(req.body?.company || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const tier = String(req.body?.tier || "Custom Partnership").trim();
    const message = String(req.body?.message || "").trim();

    if (!name || !company || !EMAIL_RE.test(email)) {
      return res.status(400).json({ error: "Name, organization, and a valid work email are required." });
    }

    const doc = await SponsorInquiry.create({ name, company, email, tier, message });
    return res.status(201).json({ ok: true, id: doc._id, message: "Partnership inquiry saved! Our team will reach out shortly." });
  } catch (err) {
    return next(err);
  }
});

router.post("/contact", async (req, res, next) => {
  try {
    if (!ensureDB(res)) return;
    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const topic = String(req.body?.topic || "General Participant Question").trim();
    const message = String(req.body?.message || "").trim();

    if (!name || !EMAIL_RE.test(email) || !message) {
      return res.status(400).json({ error: "Name, valid email, and message are required." });
    }

    const doc = await ContactMessage.create({ name, email, topic, message });
    return res.status(201).json({ ok: true, id: doc._id, message: "Message received! Our organizing team will reply soon." });
  } catch (err) {
    return next(err);
  }
});

export default router;

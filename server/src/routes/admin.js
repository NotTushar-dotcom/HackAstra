import { Router } from "express";
import { isDBConnected } from "../config/db.js";
import { requireAdmin } from "../middleware/adminAuth.js";
import Waitlist from "../models/Waitlist.js";
import SponsorInquiry from "../models/SponsorInquiry.js";
import ContactMessage from "../models/ContactMessage.js";
import Person from "../models/Person.js";
import Sponsor from "../models/Sponsor.js";
import ScheduleItem from "../models/ScheduleItem.js";

const router = Router();
router.use(requireAdmin);

router.use((req, res, next) => {
  if (!isDBConnected()) {
    return res.status(503).json({ error: "MongoDB is not connected. Start MongoDB to use admin endpoints." });
  }
  return next();
});

router.get("/overview", async (req, res, next) => {
  try {
    const [waitlist, sponsorInquiries, messages, people, sponsors, schedule] = await Promise.all([
      Waitlist.find().sort({ createdAt: -1 }).lean(),
      SponsorInquiry.find().sort({ createdAt: -1 }).lean(),
      ContactMessage.find().sort({ createdAt: -1 }).lean(),
      Person.find().sort({ order: 1, name: 1 }).lean(),
      Sponsor.find().sort({ order: 1, name: 1 }).lean(),
      ScheduleItem.find().sort({ day: 1, order: 1 }).lean(),
    ]);
    return res.json({ waitlist, sponsorInquiries, messages, people, sponsors, schedule });
  } catch (err) {
    return next(err);
  }
});

/* Manage Contributors / Volunteers / Organizers / Mentors */
router.post("/people", async (req, res, next) => {
  try {
    const { name, role, org, category, photo, tags, links, order } = req.body || {};
    if (!name || !role || !category) {
      return res.status(400).json({ error: "name, role, and category are required." });
    }
    const initials = String(name)
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || "")
      .join("") || "HA";

    const doc = await Person.create({
      name: String(name).trim(),
      role: String(role).trim(),
      org: String(org || "HackAstra 1.0").trim(),
      category,
      initials,
      photo: String(photo || "").trim(),
      tags: Array.isArray(tags) && tags.length ? tags : [category],
      links: links || {},
      order: Number(order) || 99,
    });
    return res.status(201).json(doc);
  } catch (err) {
    return next(err);
  }
});

router.delete("/people/:id", async (req, res, next) => {
  try {
    await Person.findByIdAndDelete(req.params.id);
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

/* Manage Confirmed Sponsors */
router.post("/sponsors", async (req, res, next) => {
  try {
    const { name, tier, logo, url, order } = req.body || {};
    if (!name || !tier) {
      return res.status(400).json({ error: "name and tier are required." });
    }
    const doc = await Sponsor.create({
      name: String(name).trim(),
      tier: String(tier).trim(),
      logo: String(logo || "").trim(),
      url: String(url || "").trim(),
      order: Number(order) || 10,
    });
    return res.status(201).json(doc);
  } catch (err) {
    return next(err);
  }
});

router.delete("/sponsors/:id", async (req, res, next) => {
  try {
    await Sponsor.findByIdAndDelete(req.params.id);
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

/* Update inquiry/message statuses */
router.patch("/sponsor-inquiries/:id", async (req, res, next) => {
  try {
    const doc = await SponsorInquiry.findByIdAndUpdate(
      req.params.id,
      { status: req.body?.status || "contacted" },
      { new: true }
    );
    return res.json(doc);
  } catch (err) {
    return next(err);
  }
});

router.patch("/messages/:id", async (req, res, next) => {
  try {
    const doc = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status: req.body?.status || "reviewed" },
      { new: true }
    );
    return res.json(doc);
  } catch (err) {
    return next(err);
  }
});

export default router;

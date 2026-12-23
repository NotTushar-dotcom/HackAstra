import { Router } from "express";
import { isDBConnected } from "../config/db.js";
import EventConfig from "../models/EventConfig.js";
import Track from "../models/Track.js";
import ScheduleItem from "../models/ScheduleItem.js";
import Sponsor from "../models/Sponsor.js";
import Person from "../models/Person.js";
import Faq from "../models/Faq.js";
import {
  EVENT_CONFIG_SEED,
  TRACKS_SEED,
  SCHEDULE_SEED,
  SPONSORS_SEED,
  PEOPLE_SEED,
  FAQS_SEED,
} from "../seed/seedData.js";

const router = Router();

router.get("/health", (req, res) => {
  res.json({
    ok: true,
    service: "HackAstra 1.0 API",
    dbConnected: isDBConnected(),
    timestamp: new Date().toISOString(),
  });
});

router.get("/bootstrap", async (req, res, next) => {
  try {
    if (!isDBConnected()) {
      return res.json({
        source: "fallback",
        config: EVENT_CONFIG_SEED,
        tracks: TRACKS_SEED,
        schedule: SCHEDULE_SEED,
        sponsors: SPONSORS_SEED,
        people: PEOPLE_SEED,
        faqs: FAQS_SEED,
      });
    }

    const [config, tracks, schedule, sponsors, people, faqs] = await Promise.all([
      EventConfig.findOne({ slug: "hackastra-1-0" }).lean(),
      Track.find().sort({ order: 1 }).lean(),
      ScheduleItem.find().sort({ day: 1, order: 1 }).lean(),
      Sponsor.find().sort({ order: 1, name: 1 }).lean(),
      Person.find().sort({ order: 1, name: 1 }).lean(),
      Faq.find().sort({ order: 1 }).lean(),
    ]);

    return res.json({
      source: config ? "mongodb" : "fallback-unseeded",
      config: config || EVENT_CONFIG_SEED,
      tracks: tracks.length ? tracks : TRACKS_SEED,
      schedule: schedule.length ? schedule : SCHEDULE_SEED,
      sponsors: sponsors.length ? sponsors : SPONSORS_SEED,
      people: people.length ? people : PEOPLE_SEED,
      faqs: faqs.length ? faqs : FAQS_SEED,
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/tracks", async (req, res, next) => {
  try {
    if (!isDBConnected()) return res.json(TRACKS_SEED);
    const items = await Track.find().sort({ order: 1 }).lean();
    return res.json(items.length ? items : TRACKS_SEED);
  } catch (err) {
    return next(err);
  }
});

router.get("/schedule", async (req, res, next) => {
  try {
    const filter = req.query.day ? { day: req.query.day } : {};
    if (!isDBConnected()) {
      return res.json(req.query.day ? SCHEDULE_SEED.filter((i) => i.day === req.query.day) : SCHEDULE_SEED);
    }
    const items = await ScheduleItem.find(filter).sort({ day: 1, order: 1 }).lean();
    return res.json(items.length ? items : SCHEDULE_SEED);
  } catch (err) {
    return next(err);
  }
});

router.get("/sponsors", async (req, res, next) => {
  try {
    if (!isDBConnected()) return res.json(SPONSORS_SEED);
    const items = await Sponsor.find().sort({ order: 1, name: 1 }).lean();
    return res.json(items);
  } catch (err) {
    return next(err);
  }
});

router.get("/people", async (req, res, next) => {
  try {
    const { category, q } = req.query;
    const matchFn = (list) =>
      list.filter((p) => {
        const catOk =
          !category ||
          category === "all" ||
          p.category === category ||
          (Array.isArray(p.tags) && p.tags.includes(category));
        const term = String(q || "").trim().toLowerCase();
        const qOk =
          !term ||
          p.name.toLowerCase().includes(term) ||
          p.role.toLowerCase().includes(term) ||
          (p.org || "").toLowerCase().includes(term);
        return catOk && qOk;
      });

    if (!isDBConnected()) return res.json(matchFn(PEOPLE_SEED));
    const items = await Person.find().sort({ order: 1, name: 1 }).lean();
    return res.json(matchFn(items.length ? items : PEOPLE_SEED));
  } catch (err) {
    return next(err);
  }
});

router.get("/faqs", async (req, res, next) => {
  try {
    if (!isDBConnected()) return res.json(FAQS_SEED);
    const items = await Faq.find().sort({ order: 1 }).lean();
    return res.json(items.length ? items : FAQS_SEED);
  } catch (err) {
    return next(err);
  }
});

export default router;

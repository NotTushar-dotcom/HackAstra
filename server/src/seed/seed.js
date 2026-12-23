import dotenv from "dotenv";
import mongoose from "mongoose";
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
} from "./seedData.js";

dotenv.config();

async function seed() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/hackastra";
  await mongoose.connect(uri);
  console.log(`[SEED] Connected to ${mongoose.connection.name}`);

  await EventConfig.findOneAndUpdate(
    { slug: EVENT_CONFIG_SEED.slug },
    EVENT_CONFIG_SEED,
    { upsert: true, new: true }
  );

  await Track.deleteMany({});
  await Track.insertMany(TRACKS_SEED);

  await ScheduleItem.deleteMany({});
  await ScheduleItem.insertMany(SCHEDULE_SEED);

  await Sponsor.deleteMany({});
  if (SPONSORS_SEED.length) {
    await Sponsor.insertMany(SPONSORS_SEED);
  }

  await Person.deleteMany({});
  await Person.insertMany(PEOPLE_SEED);

  await Faq.deleteMany({});
  await Faq.insertMany(FAQS_SEED);

  console.log(
    `[SEED] Done! Tracks: ${TRACKS_SEED.length}, Schedule: ${SCHEDULE_SEED.length}, People: ${PEOPLE_SEED.length}, FAQs: ${FAQS_SEED.length}, Sponsors: ${SPONSORS_SEED.length}`
  );
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("[SEED] Failed:", err);
  process.exit(1);
});

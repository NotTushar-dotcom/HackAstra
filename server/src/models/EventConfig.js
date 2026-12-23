import mongoose from "mongoose";

const eventConfigSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, default: "hackastra-1-0" },
    event: { type: Object, required: true },
    socials: { type: Object, default: {} },
    marquees: { type: Object, default: { top: [], bottom: [] } },
    stats: { type: Array, default: [] },
    coHosts: { type: Array, default: [] },
    prizes: { type: Array, default: [] },
    specialAwards: { type: Array, default: [] },
    perks: { type: Array, default: [] },
    milestones: { type: Array, default: [] },
    sponsorTiers: { type: Array, default: [] },
    peopleCategories: { type: Array, default: [] },
    rubric: { type: Array, default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("EventConfig", eventConfigSchema);

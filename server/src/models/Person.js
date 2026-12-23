import mongoose from "mongoose";

const personSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    org: { type: String, default: "HackAstra 1.0" },
    category: {
      type: String,
      required: true,
      enum: [
        "faculty",
        "organizers",
        "ellusion",
        "ieee",
        "tech",
        "design",
        "outreach",
        "logistics",
        "volunteers",
        "mentors",
      ],
    },
    initials: { type: String, default: "HA" },
    photo: { type: String, default: "" },
    tags: { type: [String], default: [] },
    links: {
      linkedin: { type: String, default: "" },
      github: { type: String, default: "" },
      instagram: { type: String, default: "" },
    },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Person", personSchema);

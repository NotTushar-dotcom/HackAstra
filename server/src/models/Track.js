import mongoose from "mongoose";

const problemStatementSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    difficulty: { type: String, default: "All Levels" },
    brief: { type: String, required: true },
  },
  { _id: false }
);

const trackSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    icon: { type: String, default: "⚡" },
    name: { type: String, required: true, trim: true },
    tagline: { type: String, required: true },
    description: { type: String, required: true },
    difficulty: { type: String, default: "All Levels" },
    bounty: { type: String, default: "Track Winner Prize + Swag" },
    order: { type: Number, default: 0 },
    problemStatements: { type: [problemStatementSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("Track", trackSchema);

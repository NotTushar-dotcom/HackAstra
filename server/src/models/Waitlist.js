import mongoose from "mongoose";

const waitlistSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 180 },
    college: { type: String, default: "", trim: true, maxlength: 180 },
  },
  { timestamps: true }
);

export default mongoose.model("Waitlist", waitlistSchema);

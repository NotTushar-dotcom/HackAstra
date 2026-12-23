import mongoose from "mongoose";

const scheduleItemSchema = new mongoose.Schema(
  {
    day: { type: String, enum: ["day1", "day2"], required: true },
    time: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    hall: { type: String, required: true, trim: true },
    type: { type: String, default: "General" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("ScheduleItem", scheduleItemSchema);

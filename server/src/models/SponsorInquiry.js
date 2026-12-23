import mongoose from "mongoose";

const sponsorInquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    company: { type: String, required: true, trim: true, maxlength: 160 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 180 },
    tier: { type: String, default: "Custom Partnership", trim: true },
    message: { type: String, default: "", trim: true, maxlength: 2000 },
    status: { type: String, enum: ["new", "contacted", "confirmed", "archived"], default: "new" },
  },
  { timestamps: true }
);

export default mongoose.model("SponsorInquiry", sponsorInquirySchema);

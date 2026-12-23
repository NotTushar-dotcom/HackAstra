import mongoose from "mongoose";

const faqSchema = new mongoose.Schema(
  {
    cat: { type: String, required: true, trim: true },
    q: { type: String, required: true, trim: true },
    a: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Faq", faqSchema);

import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 180 },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["participant"], default: "participant" },

    /* Event registration state */
    registered: { type: Boolean, default: false },
    participantId: { type: String, unique: true, sparse: true, trim: true },
    verificationCode: { type: String, unique: true, sparse: true, trim: true },
    registeredAt: { type: Date, default: null },

    /* Registration profile details */
    college: { type: String, default: "", trim: true, maxlength: 180 },
    phone: { type: String, default: "", trim: true, maxlength: 30 },
    yearOfStudy: { type: String, default: "", trim: true, maxlength: 40 },
    branch: { type: String, default: "", trim: true, maxlength: 100 },
    trackInterest: { type: String, default: "", trim: true, maxlength: 80 },

    /* Team link */
    teamId: { type: mongoose.Schema.Types.ObjectId, ref: "Team", default: null },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);

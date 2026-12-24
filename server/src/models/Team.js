import mongoose from "mongoose";

const teamSchema = new mongoose.Schema(
  {
    teamId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    inviteCode: { type: String, required: true, unique: true, trim: true, uppercase: true },
    track: { type: String, default: "Open Innovation", trim: true, maxlength: 80 },
    leaderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    maxMembers: { type: Number, default: 4 },
  },
  { timestamps: true }
);

export default mongoose.model("Team", teamSchema);

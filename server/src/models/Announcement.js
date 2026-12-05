import mongoose from "mongoose";
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },
  audience: { type: String, enum: ["all", "student", "faculty", "placement"], default: "all" },
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  authorName: { type: String, required: true }
}, { timestamps: true });
export default mongoose.model("Announcement", schema);

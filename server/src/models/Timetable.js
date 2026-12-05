import mongoose from "mongoose";
const schema = new mongoose.Schema({
  day: { type: String, enum: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"], required: true },
  subject: { type: String, required: true, trim: true },
  facultyName: { type: String, required: true, trim: true },
  facultyId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  semester: { type: Number, required: true, min: 1, max: 8 },
  section: { type: String, required: true, trim: true, uppercase: true },
  room: { type: String, required: true, trim: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  classType: { type: String, enum: ["Theory","Lab"], default: "Theory" }
}, { timestamps: true });
export default mongoose.model("Timetable", schema);

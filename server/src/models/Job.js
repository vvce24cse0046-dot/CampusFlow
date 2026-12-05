import mongoose from "mongoose";
const applicationSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  studentName: String,
  email: String,
  usn: String,
  appliedAt: { type: Date, default: Date.now }
});
const schema = new mongoose.Schema({
  company: { type: String, required: true },
  role: { type: String, required: true },
  description: { type: String, required: true },
  eligibility: { type: String, default: "As per company criteria" },
  package: { type: String, default: "Not specified" },
  deadline: { type: String, required: true },
  applications: [applicationSchema],
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });
export default mongoose.model("Job", schema);

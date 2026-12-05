import mongoose from "mongoose";
const submissionSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  studentName: String,
  text: { type: String, required: true },
  submittedAt: { type: Date, default: Date.now }
}, { _id: true });
const schema = new mongoose.Schema({
  title: { type: String, required: true },
  subject: { type: String, required: true },
  description: { type: String, required: true },
  dueDate: { type: String, required: true },
  semester: { type: Number, required: true },
  section: { type: String, default: "A" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  createdByName: String,
  submissions: [submissionSchema]
}, { timestamps: true });
export default mongoose.model("Assignment", schema);

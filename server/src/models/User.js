import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ["student", "faculty", "admin", "placement"], required: true },
  semester: { type: Number, min: 1, max: 8, default: 5 },
  section: { type: String, default: "A" },
  usn: { type: String, default: "" },
  department: { type: String, default: "CSE" }
}, { timestamps: true });

schema.pre("save", async function () {
  if (this.isModified("password")) this.password = await bcrypt.hash(this.password, 10);
});
schema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};
export default mongoose.model("User", schema);

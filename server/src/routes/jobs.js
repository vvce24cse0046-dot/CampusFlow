import express from "express";
import Job from "../models/Job.js";
import { protect, allow } from "../middleware/auth.js";
const router = express.Router();
router.get("/", protect, async (req, res) => res.json(await Job.find().sort({ createdAt: -1 })));
router.post("/", protect, allow("placement","admin"), async (req, res) => {
  try {
    const row = await Job.create({ ...req.body, postedBy: req.user._id });
    res.status(201).json(row);
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.post("/:id/apply", protect, allow("student"), async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: "Job not found" });
  if (job.applications.some(a => String(a.student) === String(req.user._id))) {
    return res.status(409).json({ message: "You have already applied" });
  }
  job.applications.push({ student: req.user._id, studentName: req.user.name, email: req.user.email, usn: req.user.usn });
  await job.save();
  res.json({ message: "Application submitted successfully" });
});
router.delete("/:id", protect, allow("admin","placement"), async (req, res) => {
  await Job.findByIdAndDelete(req.params.id);
  res.json({ message: "Job deleted" });
});
export default router;

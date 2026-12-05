import express from "express";
import Assignment from "../models/Assignment.js";
import { protect, allow } from "../middleware/auth.js";
const router = express.Router();
router.get("/", protect, async (req, res) => {
  const filter = {};
  if (req.user.role === "student") {
    filter.semester = req.user.semester;
    filter.section = req.user.section;
  }
  res.json(await Assignment.find(filter).sort({ dueDate: 1 }));
});
router.post("/", protect, allow("faculty","admin"), async (req, res) => {
  try {
    const row = await Assignment.create({ ...req.body, createdBy: req.user._id, createdByName: req.user.name });
    res.status(201).json(row);
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.post("/:id/submit", protect, allow("student"), async (req, res) => {
  try {
    const row = await Assignment.findById(req.params.id);
    if (!row) return res.status(404).json({ message: "Assignment not found" });
    row.submissions = row.submissions.filter(s => String(s.student) !== String(req.user._id));
    row.submissions.push({ student: req.user._id, studentName: req.user.name, text: req.body.text });
    await row.save();
    res.json({ message: "Assignment submitted", assignment: row });
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.delete("/:id", protect, allow("admin","faculty"), async (req, res) => {
  const row = await Assignment.findByIdAndDelete(req.params.id);
  if (!row) return res.status(404).json({ message: "Assignment not found" });
  res.json({ message: "Assignment deleted" });
});
export default router;

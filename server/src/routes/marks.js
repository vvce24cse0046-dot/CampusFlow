import express from "express";
import Mark from "../models/Mark.js";
import User from "../models/User.js";
import { protect, allow } from "../middleware/auth.js";
const router = express.Router();
router.get("/", protect, async (req, res) => {
  const filter = req.user.role === "student" ? { student: req.user._id } : {};
  if (req.query.studentId && ["faculty","admin"].includes(req.user.role)) filter.student = req.query.studentId;
  res.json(await Mark.find(filter).sort({ createdAt: -1 }));
});
router.post("/", protect, allow("faculty","admin"), async (req, res) => {
  try {
    const student = await User.findById(req.body.studentId);
    if (!student || student.role !== "student") return res.status(404).json({ message: "Student not found" });
    const row = await Mark.create({
      student: student._id, studentName: student.name, usn: student.usn,
      subject: req.body.subject, exam: req.body.exam, marks: req.body.marks,
      maxMarks: req.body.maxMarks, semester: student.semester, enteredBy: req.user._id
    });
    res.status(201).json(row);
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.delete("/:id", protect, allow("admin"), async (req, res) => {
  await Mark.findByIdAndDelete(req.params.id);
  res.json({ message: "Mark deleted" });
});
export default router;

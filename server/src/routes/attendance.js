import express from "express";
import Attendance from "../models/Attendance.js";
import User from "../models/User.js";
import { protect, allow } from "../middleware/auth.js";
const router = express.Router();
router.get("/mine", protect, allow("student"), async (req, res) => {
  res.json(await Attendance.find({ student: req.user._id }).sort({ date: -1 }));
});
router.get("/students", protect, allow("faculty","admin"), async (req, res) => {
  const filter = {};
  if (req.query.semester) filter.semester = Number(req.query.semester);
  if (req.query.section) filter.section = req.query.section;
  const students = await User.find({ role: "student", ...filter }).select("name email usn semester section");
  res.json(students);
});
router.get("/", protect, allow("faculty","admin"), async (req, res) => {
  const filter = {};
  if (req.query.date) filter.date = req.query.date;
  if (req.query.subject) filter.subject = req.query.subject;
  res.json(await Attendance.find(filter).sort({ date: -1 }));
});
router.post("/", protect, allow("faculty","admin"), async (req, res) => {
  try {
    const student = await User.findById(req.body.studentId);
    if (!student || student.role !== "student") return res.status(404).json({ message: "Student not found" });
    const row = await Attendance.findOneAndUpdate(
      { student: student._id, subject: req.body.subject, date: req.body.date },
      { student: student._id, studentName: student.name, usn: student.usn, subject: req.body.subject,
        date: req.body.date, status: req.body.status, markedBy: req.user._id },
      { new: true, upsert: true, runValidators: true }
    );
    res.status(201).json(row);
  } catch (e) { res.status(400).json({ message: e.message }); }
});
export default router;

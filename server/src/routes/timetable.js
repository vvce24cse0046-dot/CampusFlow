import express from "express";
import Timetable from "../models/Timetable.js";
import { protect, allow } from "../middleware/auth.js";
const router = express.Router();

router.get("/", protect, async (req, res) => {
  const semester = Number(req.query.semester || req.user.semester || 5);
  const section = String(req.query.section || req.user.section || "A").toUpperCase();
  const rows = await Timetable.find({ semester, section }).sort({ day: 1, startTime: 1 });
  res.json(rows);
});

router.post("/", protect, allow("admin"), async (req, res) => {
  try {
    const data = { ...req.body, semester: Number(req.body.semester), section: String(req.body.section || "").toUpperCase() };
    if (!data.startTime || !data.endTime || data.startTime >= data.endTime) {
      return res.status(400).json({ message: "End time must be later than start time" });
    }
    const clash = await Timetable.findOne({
      day: data.day,
      startTime: { $lt: data.endTime },
      endTime: { $gt: data.startTime },
      $or: [
        { semester: data.semester, section: data.section },
        ...(data.facultyId ? [{ facultyId: data.facultyId }] : [{ facultyName: data.facultyName }]),
        { room: data.room }
      ]
    });
    if (clash) return res.status(409).json({ message: "Timetable clash: section, faculty, or room is already booked" });
    const row = await Timetable.create(data);
    res.status(201).json(row);
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.delete("/:id", protect, allow("admin"), async (req, res) => {
  const row = await Timetable.findByIdAndDelete(req.params.id);
  if (!row) return res.status(404).json({ message: "Timetable entry not found" });
  res.json({ message: "Timetable entry deleted" });
});
export default router;

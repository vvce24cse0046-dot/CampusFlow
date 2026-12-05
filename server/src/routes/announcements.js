import express from "express";
import Announcement from "../models/Announcement.js";
import { protect, allow } from "../middleware/auth.js";
const router = express.Router();
router.get("/", protect, async (req, res) => {
  const audience = req.user.role;
  const rows = await Announcement.find({ audience: { $in: ["all", audience] } }).sort({ createdAt: -1 });
  res.json(rows);
});
router.post("/", protect, allow("faculty","admin"), async (req, res) => {
  try {
    const row = await Announcement.create({
      title: req.body.title, message: req.body.message,
      audience: req.body.audience || "all", author: req.user._id, authorName: req.user.name
    });
    res.status(201).json(row);
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.delete("/:id", protect, allow("admin"), async (req, res) => {
  const row = await Announcement.findByIdAndDelete(req.params.id);
  if (!row) return res.status(404).json({ message: "Announcement not found" });
  res.json({ message: "Announcement deleted" });
});
export default router;

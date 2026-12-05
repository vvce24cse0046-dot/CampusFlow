import express from "express";
import User from "../models/User.js";
import { protect, allow } from "../middleware/auth.js";
const router = express.Router();
router.get("/", protect, allow("admin","faculty","placement"), async (req, res) => {
  const filter = req.query.role ? { role: req.query.role } : {};
  res.json(await User.find(filter).select("name email role semester section usn department").sort({ name: 1 }));
});
router.post("/", protect, allow("admin"), async (req, res) => {
  try {
    const row = await User.create(req.body);
    res.status(201).json({ id: row._id, name: row.name, email: row.email, role: row.role });
  } catch (e) { res.status(400).json({ message: e.code === 11000 ? "Email already exists" : e.message }); }
});
router.delete("/:id", protect, allow("admin"), async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) return res.status(400).json({ message: "You cannot delete your own account" });
  const row = await User.findByIdAndDelete(req.params.id);
  if (!row) return res.status(404).json({ message: "User not found" });
  res.json({ message: "User deleted" });
});
export default router;

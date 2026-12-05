import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();
const publicUser = (u) => ({
  id: u._id, name: u.name, email: u.email, role: u.role,
  semester: u.semester, section: u.section, usn: u.usn, department: u.department
});
router.post("/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").toLowerCase().trim();
    const password = String(req.body.password || "");
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user: publicUser(user) });
  } catch (e) { res.status(500).json({ message: "Login failed", error: e.message }); }
});
router.get("/me", protect, (req, res) => res.json({ user: publicUser(req.user) }));
export default router;

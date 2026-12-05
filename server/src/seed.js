import "dotenv/config";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";
import Announcement from "./models/Announcement.js";
import Job from "./models/Job.js";

const accounts = [
  { name: "CampusFlow Admin", email: "admin@campusflow.local", password: "Campus@123", role: "admin", semester: 5, section: "A", usn: "ADMIN001" },
  { name: "Demo Faculty", email: "faculty@campusflow.local", password: "Campus@123", role: "faculty", semester: 5, section: "A", usn: "FAC001" },
  { name: "Demo Student", email: "student@campusflow.local", password: "Campus@123", role: "student", semester: 5, section: "A", usn: "4TV24CS001" },
  { name: "Placement Coordinator", email: "placement@campusflow.local", password: "Campus@123", role: "placement", semester: 5, section: "A", usn: "PLACE001" }
];

try {
  await connectDB();
  for (const account of accounts) {
    const existing = await User.findOne({ email: account.email }).select("+password");
    if (existing) {
      existing.name = account.name;
      existing.role = account.role;
      existing.semester = account.semester;
      existing.section = account.section;
      existing.usn = account.usn;
      existing.password = account.password;
      await existing.save();
    } else {
      await User.create(account);
    }
  }
  const admin = await User.findOne({ email: "admin@campusflow.local" });
  if (!(await Announcement.exists({ title: "Welcome to CampusFlow" }))) {
    await Announcement.create({ title: "Welcome to CampusFlow", message: "Your college portal is ready. Check your timetable, attendance, assignments and placement updates here.", audience: "all", author: admin._id, authorName: admin.name });
  }
  const placement = await User.findOne({ email: "placement@campusflow.local" });
  if (!(await Job.exists({ company: "CampusFlow Demo Partner" }))) {
    await Job.create({ company: "CampusFlow Demo Partner", role: "Graduate Trainee", description: "Demo placement opportunity. Replace this with verified company details.", eligibility: "Semester 5 or above; demo listing", package: "As per company policy", deadline: "2027-06-30", postedBy: placement._id });
  }
  console.log("Seed completed. Demo accounts use password Campus@123.");
  await (await import("mongoose")).default.disconnect();
  process.exit(0);
} catch (error) {
  console.error("Seed failed:", error.message);
  process.exit(1);
}

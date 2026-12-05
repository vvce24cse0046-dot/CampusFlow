# CampusFlow — Full MERN College Management System

Four role-based portals: Student, Faculty, Admin, and Placement Coordinator.

## Features included
- JWT authentication and protected API routes
- Role-specific portals and navigation
- Announcements: view for all roles; faculty/admin can publish; admin can delete
- Timetable: view by semester/section; admin can add/delete; overlap checks for section, faculty, and room
- Attendance: students view their records; faculty/admin can mark attendance and view records
- Assignments: faculty/admin can create; students can view and submit; faculty/admin can view submissions
- Marks: faculty/admin can enter marks; students can view their marks
- Placements: placement/admin can post jobs; students can view jobs and apply; placement/admin can view applicants
- Admin user directory and role-based demo users

## Requirements
- Node.js 20 or newer
- MongoDB local service OR MongoDB Atlas URI
- Internet for the first `npm install`

## Setup
1. Extract the ZIP.
2. Open the extracted `CampusFlow-Full` folder in VS Code.
3. Open Terminal in that folder.

### Backend terminal
```bash
cd server
npm install
```
Copy `.env.example` to `.env`. Set `MONGO_URI` and a private `JWT_SECRET`.
Then:
```bash
npm run seed
npm run dev
```
Keep this terminal open.

### Frontend terminal
Open a second terminal at the project root, then:
```bash
cd client
npm install
npm run dev
```
Open the exact URL printed by Vite.

## Demo accounts
All passwords are `Campus@123`.
- Admin: `admin@campusflow.local`
- Faculty: `faculty@campusflow.local`
- Student: `student@campusflow.local`
- Placement: `placement@campusflow.local`

## Important
- The seed command is run from the `server` folder, not `client`.
- MongoDB must be running, or use an Atlas connection string in `server/.env`.
- Keep both terminals running while using the app.
- If Vite says port 5173 is busy, open the alternate URL it prints.
- This is a functional academic starter, not a production-certified college ERP. Before real deployment, add institutional policies, backups, audit logs, stronger validation, email delivery, and security review.

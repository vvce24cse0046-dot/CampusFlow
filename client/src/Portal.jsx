import { useEffect, useMemo, useState } from "react";
import { NavLink, Route, Routes, useNavigate } from "react-router-dom";
import API from "./api";
import { useAuth } from "./AuthContext";

const roleLabels = { student: "Student Portal", faculty: "Faculty Portal", admin: "Admin Portal", placement: "Placement Portal" };
const navByRole = {
  student: [["Overview","/"],["Timetable","/timetable"],["Announcements","/announcements"],["Attendance","/attendance"],["Assignments","/assignments"],["Marks","/marks"],["Placements","/placements"]],
  faculty: [["Overview","/"],["Timetable","/timetable"],["Announcements","/announcements"],["Attendance","/attendance"],["Assignments","/assignments"],["Marks","/marks"]],
  admin: [["Overview","/"],["Timetable","/timetable"],["Announcements","/announcements"],["Attendance","/attendance"],["Assignments","/assignments"],["Marks","/marks"],["Placements","/placements"],["Users","/users"]],
  placement: [["Overview","/"],["Announcements","/announcements"],["Placements","/placements"],["Users","/users"]]
};
function Shell({ children }) {
  const { user, logout } = useAuth(); const navigate = useNavigate();
  return <div className="app-shell">
    <aside className="sidebar"><div className="logo"><span>CF</span><div><b>CampusFlow</b><small>Smart Campus</small></div></div>
      <div className="portal-label">{roleLabels[user.role]}</div>
      <nav>{(navByRole[user.role] || []).map(([label,path])=><NavLink key={path} to={path} end={path==="/"}>{label}</NavLink>)}</nav>
      <div className="side-user"><div className="avatar">{user.name?.[0]}</div><div><b>{user.name}</b><small>{user.role}</small></div></div>
      <button className="logout" onClick={()=>{logout();navigate("/login");}}>Sign out</button>
    </aside>
    <main className="main"><header className="topbar"><div><span className="eyebrow">CAMPUS MANAGEMENT</span><h2>{roleLabels[user.role]}</h2></div><div className="top-user">Welcome, <b>{user.name}</b></div></header>{children}</main>
  </div>;
}
function useLoad(path, deps=[]) {
  const [data,setData]=useState([]), [error,setError]=useState(""), [loading,setLoading]=useState(true), [refresh,setRefresh]=useState(0);
  useEffect(()=>{let live=true;setLoading(true);API.get(path).then(r=>{if(live){setData(r.data);setError("");}}).catch(e=>{if(live)setError(e.response?.data?.message || "Could not load data");}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;};},[path,refresh,...deps]);
  return {data,error,loading,reload:()=>setRefresh(x=>x+1)};
}
function Notice({error}) { return error ? <div className="alert error">{error}</div> : null; }
function PageHead({title,sub,children}) { return <div className="page-head"><div><h1>{title}</h1><p>{sub}</p></div>{children}</div>; }
function Overview() {
  const {user}=useAuth();
  const paths=["/announcements","/assignments","/jobs"];
  const a=useLoad(paths[0]), b=useLoad(paths[1]), c=useLoad(paths[2]);
  return <><PageHead title={`Good day, ${user.name.split(" ")[0]} 👋`} sub="Here is what's happening in your campus workspace."/>
    <div className="stat-grid"><Stat label="Announcements" value={a.data.length}/><Stat label="Assignments" value={b.data.length}/><Stat label="Placement opportunities" value={c.data.length}/><Stat label="Your role" value={user.role.toUpperCase()}/></div>
    <div className="panel"><h3>Quick updates</h3>{a.data.slice(0,3).map(x=><article className="list-item" key={x._id}><b>{x.title}</b><p>{x.message}</p><small>{x.authorName} · {new Date(x.createdAt).toLocaleDateString()}</small></article>)}{!a.loading&&!a.data.length&&<p className="muted">No announcements yet.</p>}</div>
  </>;
}
function Stat({label,value}) { return <div className="stat"><span>{label}</span><strong>{value}</strong></div>; }

function TimetablePage() {
  const {user}=useAuth(); const [sem,setSem]=useState(user.semester||5),[section,setSection]=useState(user.section||"A");
  const [rows,setRows]=useState([]),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  const [form,setForm]=useState({day:"Monday",subject:"",facultyName:"",semester:user.semester||5,section:user.section||"A",room:"",startTime:"09:00",endTime:"10:00",classType:"Theory"});
  const admin=user.role==="admin";
  async function load(){try{setError("");const r=await API.get("/timetable",{params:{semester:sem,section}});setRows(r.data);}catch(e){setError(e.response?.data?.message||"Unable to load timetable");}}
  useEffect(()=>{load();},[sem,section]);
  async function add(e){e.preventDefault();setBusy(true);setError("");try{await API.post("/timetable",form);setForm({...form,subject:"",facultyName:"",room:""});await load();}catch(e){setError(e.response?.data?.message||"Could not add class");}finally{setBusy(false);}}
  async function remove(id){if(!confirm("Delete this timetable entry?"))return;try{await API.delete(`/timetable/${id}`);load();}catch(e){setError(e.response?.data?.message||"Delete failed");}}
  const days=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  return <><PageHead title="Class timetable" sub="Weekly classes by semester and section."/>
    <div className="toolbar"><label>Semester<select value={sem} onChange={e=>setSem(e.target.value)}>{[1,2,3,4,5,6,7,8].map(n=><option key={n}>{n}</option>)}</select></label><label>Section<select value={section} onChange={e=>setSection(e.target.value)}>{["A","B","C","D"].map(x=><option key={x}>{x}</option>)}</select></label></div>
    <Notice error={error}/>
    {admin&&<form className="panel form-grid" onSubmit={add}><h3 className="span-all">Add timetable class</h3>
      <label>Day<select value={form.day} onChange={e=>setForm({...form,day:e.target.value})}>{days.map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Subject<input required value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})}/></label>
      <label>Faculty name<input required value={form.facultyName} onChange={e=>setForm({...form,facultyName:e.target.value})}/></label>
      <label>Semester<input type="number" min="1" max="8" required value={form.semester} onChange={e=>setForm({...form,semester:e.target.value})}/></label>
      <label>Section<input required value={form.section} onChange={e=>setForm({...form,section:e.target.value.toUpperCase()})}/></label>
      <label>Room<input required value={form.room} onChange={e=>setForm({...form,room:e.target.value})}/></label>
      <label>Start<input type="time" required value={form.startTime} onChange={e=>setForm({...form,startTime:e.target.value})}/></label>
      <label>End<input type="time" required value={form.endTime} onChange={e=>setForm({...form,endTime:e.target.value})}/></label>
      <label>Type<select value={form.classType} onChange={e=>setForm({...form,classType:e.target.value})}><option>Theory</option><option>Lab</option></select></label>
      <button className="primary span-all" disabled={busy}>{busy?"Saving…":"Add class"}</button>
    </form>}
    <div className="day-grid">{days.map(day=>{const list=rows.filter(x=>x.day===day);return <section className="panel day-card" key={day}><h3>{day}</h3>{list.length?list.map(x=><div className="class-item" key={x._id}><b>{x.subject}</b><span>{x.startTime}–{x.endTime}</span><small>{x.facultyName} · {x.room} · {x.classType}</small>{admin&&<button className="text-danger" onClick={()=>remove(x._id)}>Delete</button>}</div>):<p className="muted">No classes scheduled.</p>}</section>;})}</div>
  </>;
}
function AnnouncementsPage() {
  const {user}=useAuth();const {data,error,loading,reload}=useLoad("/announcements");
  const [form,setForm]=useState({title:"",message:"",audience:"all"});const canPost=["faculty","admin"].includes(user.role);
  async function submit(e){e.preventDefault();try{await API.post("/announcements",form);setForm({title:"",message:"",audience:"all"});reload();}catch(e){alert(e.response?.data?.message||"Could not publish");}}
  async function del(id){if(confirm("Delete announcement?")){await API.delete(`/announcements/${id}`);reload();}}
  return <><PageHead title="Announcements" sub="Campus news, notices and important updates."/><Notice error={error}/>
    {canPost&&<form className="panel form-grid" onSubmit={submit}><h3 className="span-all">Publish announcement</h3><label>Title<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label><label>Audience<select value={form.audience} onChange={e=>setForm({...form,audience:e.target.value})}><option value="all">Everyone</option><option value="student">Students</option><option value="faculty">Faculty</option><option value="placement">Placement team</option></select></label><label className="span-all">Message<textarea required rows="3" value={form.message} onChange={e=>setForm({...form,message:e.target.value})}/></label><button className="primary span-all">Publish</button></form>}
    <div className="stack">{loading?<p>Loading…</p>:data.map(x=><article className="panel" key={x._id}><div className="between"><h3>{x.title}</h3>{user.role==="admin"&&<button className="text-danger" onClick={()=>del(x._id)}>Delete</button>}</div><p>{x.message}</p><small className="muted">{x.authorName} · {new Date(x.createdAt).toLocaleString()} · {x.audience}</small></article>)}</div>
  </>;
}
function AttendancePage() {
  const {user}=useAuth();const isStudent=user.role==="student";
  const {data:mine,error:mineErr,loading:mineLoad,reload}=useLoad(isStudent?"/attendance/mine":"/attendance");
  const [students,setStudents]=useState([]),[form,setForm]=useState({studentId:"",subject:"",date:new Date().toISOString().slice(0,10),status:"Present"}),[err,setErr]=useState("");
  useEffect(()=>{if(!isStudent)API.get("/users",{params:{role:"student"}}).then(r=>setStudents(r.data)).catch(e=>setErr(e.response?.data?.message||"Could not load students"));},[]);
  async function mark(e){e.preventDefault();try{await API.post("/attendance",form);setErr("");reload();}catch(e){setErr(e.response?.data?.message||"Could not mark attendance");}}
  return <><PageHead title="Attendance" sub={isStudent?"Your attendance record.":"Record and review student attendance."}/><Notice error={err||mineErr}/>
    {!isStudent&&<form className="panel form-grid" onSubmit={mark}><h3 className="span-all">Mark attendance</h3><label>Student<select required value={form.studentId} onChange={e=>setForm({...form,studentId:e.target.value})}><option value="">Choose student</option>{students.map(s=><option key={s._id} value={s._id}>{s.name} — {s.usn}</option>)}</select></label><label>Subject<input required value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})}/></label><label>Date<input type="date" required value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label><label>Status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option>Present</option><option>Absent</option></select></label><button className="primary span-all">Save attendance</button></form>}
    <DataTable loading={mineLoad} rows={mine} columns={isStudent?["date","subject","status"]:["studentName","usn","date","subject","status"]}/>
  </>;
}
function AssignmentsPage() {
  const {user}=useAuth();const {data,error,loading,reload}=useLoad("/assignments");const [students,setStudents]=useState([]);
  const [form,setForm]=useState({title:"",subject:"",description:"",dueDate:"",semester:user.semester||5,section:user.section||"A"});
  const [submission,setSubmission]=useState({});const canCreate=["faculty","admin"].includes(user.role);
  useEffect(()=>{if(canCreate)API.get("/users",{params:{role:"student"}}).then(r=>setStudents(r.data)).catch(()=>{});},[]);
  async function create(e){e.preventDefault();try{await API.post("/assignments",form);setForm({...form,title:"",subject:"",description:"",dueDate:""});reload();}catch(e){alert(e.response?.data?.message||"Could not create assignment");}}
  async function submit(id){try{await API.post(`/assignments/${id}/submit`,{text:submission[id]||""});alert("Submitted successfully");reload();}catch(e){alert(e.response?.data?.message||"Submission failed");}}
  return <><PageHead title="Assignments" sub="Assignment instructions, deadlines and submissions."/><Notice error={error}/>
    {canCreate&&<form className="panel form-grid" onSubmit={create}><h3 className="span-all">Create assignment</h3><label>Title<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label><label>Subject<input required value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})}/></label><label>Due date<input type="date" required value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})}/></label><label>Semester<input type="number" min="1" max="8" value={form.semester} onChange={e=>setForm({...form,semester:e.target.value})}/></label><label>Section<input value={form.section} onChange={e=>setForm({...form,section:e.target.value.toUpperCase()})}/></label><label className="span-all">Instructions<textarea required rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><button className="primary span-all">Create assignment</button></form>}
    <div className="stack">{loading?<p>Loading…</p>:data.map(x=><article className="panel" key={x._id}><div className="between"><h3>{x.title}</h3><span className="badge">Due {x.dueDate}</span></div><p><b>{x.subject}</b> · Semester {x.semester} {x.section}</p><p>{x.description}</p><small className="muted">Posted by {x.createdByName} · {x.submissions?.length||0} submissions</small>
      {user.role==="student"&&<div className="submit-row"><input placeholder="Paste your answer or submission link" value={submission[x._id]||""} onChange={e=>setSubmission({...submission,[x._id]:e.target.value})}/><button className="primary" onClick={()=>submit(x._id)}>Submit</button></div>}
      {canCreate&&x.submissions?.length>0&&<details><summary>View submissions</summary>{x.submissions.map(s=><p key={s._id}>{s.studentName}: {s.text}</p>)}</details>}
    </article>)}</div>
  </>;
}
function MarksPage() {
  const {user}=useAuth();const {data,error,loading,reload}=useLoad("/marks");const [students,setStudents]=useState([]);
  const [form,setForm]=useState({studentId:"",subject:"",exam:"Internal Assessment",marks:"",maxMarks:"25"});
  const canEnter=["faculty","admin"].includes(user.role);
  useEffect(()=>{if(canEnter)API.get("/users",{params:{role:"student"}}).then(r=>setStudents(r.data)).catch(()=>{});},[]);
  async function save(e){e.preventDefault();try{await API.post("/marks",form);setForm({...form,studentId:"",subject:"",marks:""});reload();}catch(e){alert(e.response?.data?.message||"Could not save marks");}}
  return <><PageHead title="Marks & results" sub={user.role==="student"?"Your published marks.":"Enter and review student marks."}/><Notice error={error}/>
    {canEnter&&<form className="panel form-grid" onSubmit={save}><h3 className="span-all">Enter marks</h3><label>Student<select required value={form.studentId} onChange={e=>setForm({...form,studentId:e.target.value})}><option value="">Choose student</option>{students.map(s=><option key={s._id} value={s._id}>{s.name} — {s.usn}</option>)}</select></label><label>Subject<input required value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})}/></label><label>Exam<input value={form.exam} onChange={e=>setForm({...form,exam:e.target.value})}/></label><label>Marks<input type="number" min="0" required value={form.marks} onChange={e=>setForm({...form,marks:e.target.value})}/></label><label>Maximum marks<input type="number" min="1" required value={form.maxMarks} onChange={e=>setForm({...form,maxMarks:e.target.value})}/></label><button className="primary span-all">Save marks</button></form>}
    <DataTable loading={loading} rows={data} columns={user.role==="student"?["subject","exam","marks","maxMarks"]:["studentName","usn","subject","exam","marks","maxMarks"]}/>
  </>;
}
function PlacementsPage() {
  const {user}=useAuth();const {data,error,loading,reload}=useLoad("/jobs");
  const [form,setForm]=useState({company:"",role:"",description:"",eligibility:"",package:"",deadline:""});
  const canPost=["placement","admin"].includes(user.role);
  async function post(e){e.preventDefault();try{await API.post("/jobs",form);setForm({company:"",role:"",description:"",eligibility:"",package:"",deadline:""});reload();}catch(e){alert(e.response?.data?.message||"Could not post job");}}
  async function apply(id){try{await API.post(`/jobs/${id}/apply`);alert("Application submitted");reload();}catch(e){alert(e.response?.data?.message||"Could not apply");}}
  async function del(id){if(confirm("Delete this job?")){await API.delete(`/jobs/${id}`);reload();}}
  return <><PageHead title="Placements" sub="Job opportunities, eligibility and applications."/><Notice error={error}/>
    {canPost&&<form className="panel form-grid" onSubmit={post}><h3 className="span-all">Post opportunity</h3><label>Company<input required value={form.company} onChange={e=>setForm({...form,company:e.target.value})}/></label><label>Role<input required value={form.role} onChange={e=>setForm({...form,role:e.target.value})}/></label><label>Package<input placeholder="e.g. 5 LPA" value={form.package} onChange={e=>setForm({...form,package:e.target.value})}/></label><label>Deadline<input type="date" required value={form.deadline} onChange={e=>setForm({...form,deadline:e.target.value})}/></label><label className="span-all">Eligibility<input value={form.eligibility} onChange={e=>setForm({...form,eligibility:e.target.value})}/></label><label className="span-all">Description<textarea required rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><button className="primary span-all">Publish opportunity</button></form>}
    <div className="job-grid">{loading?<p>Loading…</p>:data.map(j=><article className="panel job-card" key={j._id}><span className="eyebrow">PLACEMENT DRIVE</span><h3>{j.role}</h3><h4>{j.company}</h4><p>{j.description}</p><p><b>Eligibility:</b> {j.eligibility}</p><p><b>Package:</b> {j.package}</p><p><b>Deadline:</b> {j.deadline}</p><small className="muted">{j.applications?.length||0} applications</small>{user.role==="student"&&<button className="primary full" onClick={()=>apply(j._id)}>Apply now</button>}{canPost&&<button className="text-danger" onClick={()=>del(j._id)}>Delete job</button>}{canPost&&j.applications?.length>0&&<details><summary>Applicants</summary>{j.applications.map(a=><p key={a._id}>{a.studentName} · {a.email} · {a.usn}</p>)}</details>}</article>)}</div>
  </>;
}
function UsersPage() {
  const {user}=useAuth();const {data,error,loading,reload}=useLoad("/users");
  const [form,setForm]=useState({name:"",email:"",password:"Campus@123",role:"student",semester:5,section:"A",usn:"",department:"CSE"});
  if(user.role!=="admin"&&user.role!=="faculty"&&user.role!=="placement")return <p>Not permitted.</p>;
  async function create(e){e.preventDefault();try{await API.post("/users",form);setForm({...form,name:"",email:"",usn:""});reload();}catch(e){alert(e.response?.data?.message||"Could not create user");}}
  async function del(id){if(confirm("Delete this user?")){try{await API.delete(`/users/${id}`);reload();}catch(e){alert(e.response?.data?.message||"Could not delete user");}}}
  return <><PageHead title="People directory" sub="Browse students, faculty and portal users."/><Notice error={error}/>
    {user.role==="admin"&&<form className="panel form-grid" onSubmit={create}><h3 className="span-all">Create account</h3><label>Name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Email<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Temporary password<input required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label><label>Role<select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}>{["student","faculty","admin","placement"].map(x=><option key={x}>{x}</option>)}</select></label><label>Semester<input type="number" min="1" max="8" value={form.semester} onChange={e=>setForm({...form,semester:e.target.value})}/></label><label>Section<input value={form.section} onChange={e=>setForm({...form,section:e.target.value})}/></label><label>USN / Staff ID<input value={form.usn} onChange={e=>setForm({...form,usn:e.target.value})}/></label><label>Department<input value={form.department} onChange={e=>setForm({...form,department:e.target.value})}/></label><button className="primary span-all">Create account</button></form>}
    <DataTable loading={loading} rows={data} columns={["name","email","role","usn","semester","section"]} action={user.role==="admin"?row=><button className="text-danger" onClick={()=>del(row._id)}>Delete</button>:null}/>
  </>;
}
function DataTable({rows,columns,loading,action}) {
  if(loading)return <div className="panel">Loading records…</div>;
  if(!rows?.length)return <div className="panel muted">No records available yet.</div>;
  return <div className="panel table-wrap"><table><thead><tr>{columns.map(c=><th key={c}>{c.replace(/[A-Z]/g,m=>" "+m).toUpperCase()}</th>)}{action&&<th>Action</th>}</tr></thead><tbody>{rows.map((r,i)=><tr key={r._id||i}>{columns.map(c=><td key={c}>{String(r[c]??"—")}</td>)}{action&&<td>{action(r)}</td>}</tr>)}</tbody></table></div>;
}
export default function Portal() {
  return <Shell><div className="content"><Routes>
    <Route index element={<Overview/>}/><Route path="timetable" element={<TimetablePage/>}/>
    <Route path="announcements" element={<AnnouncementsPage/>}/><Route path="attendance" element={<AttendancePage/>}/>
    <Route path="assignments" element={<AssignmentsPage/>}/><Route path="marks" element={<MarksPage/>}/>
    <Route path="placements" element={<PlacementsPage/>}/><Route path="users" element={<UsersPage/>}/>
    <Route path="*" element={<Overview/>}/>
  </Routes></div></Shell>;
}

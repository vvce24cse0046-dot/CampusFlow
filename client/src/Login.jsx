import { useState } from "react";
import { useAuth } from "./AuthContext";
export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("student@campusflow.local");
  const [password, setPassword] = useState("Campus@123");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try { await login(email, password); }
    catch (err) { setError(err.response?.data?.message || "Cannot reach CampusFlow API. Check that the server is running."); }
    finally { setBusy(false); }
  }
  return <main className="login-wrap">
    <section className="login-card">
      <div className="brand-mark">CF</div><p className="eyebrow">COLLEGE MANAGEMENT PORTAL</p>
      <h1>Welcome to CampusFlow</h1><p className="muted">Sign in to continue to your campus workspace.</p>
      <form onSubmit={submit}>
        <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label>
        <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required /></label>
        {error && <div className="alert error">{error}</div>}
        <button className="primary full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
      <div className="demo-box"><b>Demo access</b><br/>Student: student@campusflow.local<br/>Password: Campus@123<br/><span>Other role emails are listed in README.md</span></div>
    </section>
  </main>;
}

import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext";
import Login from "./Login";
import Portal from "./Portal";

function Guard({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Loading CampusFlow…</div>;
  return user ? children : <Navigate to="/login" replace />;
}
function AppRoutes() {
  const { user } = useAuth();
  return <Routes>
    <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
    <Route path="/*" element={<Guard><Portal /></Guard>} />
  </Routes>;
}
export default function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>;
}

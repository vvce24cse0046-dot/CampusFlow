import { createContext, useContext, useEffect, useState } from "react";
import API from "./api";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("campusflow_user") || "null"); } catch { return null; }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("campusflow_token")));
  useEffect(() => {
    if (!localStorage.getItem("campusflow_token")) { setLoading(false); return; }
    API.get("/auth/me").then(r => {
      setUser(r.data.user); localStorage.setItem("campusflow_user", JSON.stringify(r.data.user));
    }).catch(() => { setUser(null); localStorage.removeItem("campusflow_token"); localStorage.removeItem("campusflow_user"); })
      .finally(() => setLoading(false));
  }, []);
  const login = async (email, password) => {
    const { data } = await API.post("/auth/login", { email, password });
    localStorage.setItem("campusflow_token", data.token);
    localStorage.setItem("campusflow_user", JSON.stringify(data.user));
    setUser(data.user);
  };
  const logout = () => {
    localStorage.removeItem("campusflow_token"); localStorage.removeItem("campusflow_user"); setUser(null);
  };
  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);

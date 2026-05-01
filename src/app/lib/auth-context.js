import { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
const AuthContext = createContext(null);
const SESSION_TIMEOUT = 15 * 60 * 1e3;
const AUTH_STORAGE_KEY = "appliflow_auth";
const demoAccounts = {
  applicant: "sarah.chen@email.com",
  advisor: "emily.torres@university.edu",
  admin: "admin@appliflow.com"
};
function readStoredAuth() {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
async function authRequest(path, body) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    return { success: false, error: payload.error?.message || "Request failed." };
  }
  return { success: true, ...payload.data };
}
export function AuthProvider({ children }) {
  const storedAuth = readStoredAuth();
  const [currentUser, setCurrentUser] = useState(storedAuth?.user || null);
  const [token, setToken] = useState(storedAuth?.token || null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const timerRef = useRef(null);
  const persistAuth = useCallback((user, authToken) => {
    setCurrentUser(user);
    setToken(authToken);
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ user, token: authToken }));
    setSessionExpired(false);
  }, []);
  const clearAuth = useCallback(() => {
    setCurrentUser(null);
    setToken(null);
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  }, []);
  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (currentUser) {
      timerRef.current = setTimeout(() => {
        clearAuth();
        setSessionExpired(true);
      }, SESSION_TIMEOUT);
    }
  }, [clearAuth, currentUser]);
  useEffect(() => {
    if (!currentUser) return;
    const events = ["mousedown", "keydown", "scroll", "touchstart"];
    events.forEach((e) => window.addEventListener(e, resetTimer));
    resetTimer();
    return () => {
      events.forEach((e) => window.removeEventListener(e, resetTimer));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentUser, resetTimer]);
  const login = async (email, password) => {
    const result = await authRequest("/api/auth/login", { email, password });
    if (result.success) {
      persistAuth(result.user, result.token);
      return { success: true, user: result.user };
    }
    return result;
  };
  const signup = async (name, email, password) => {
    const result = await authRequest("/api/auth/register", { name, email, password });
    if (result.success) {
      persistAuth(result.user, result.token);
      return { success: true, user: result.user };
    }
    return result;
  };
  const logout = () => {
    clearAuth();
    setSessionExpired(false);
  };
  const switchRole = async (role) => {
    const email = demoAccounts[role];
    if (!email) return { success: false, error: "Unknown demo role." };
    return login(email, "Password123!");
  };
  const dismissSessionExpired = () => setSessionExpired(false);
  return <AuthContext.Provider
    value={{ currentUser, token, isAuthenticated: !!currentUser, login, signup, logout, switchRole, sessionExpired, dismissSessionExpired }}
  >
      {children}
    </AuthContext.Provider>;
}
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

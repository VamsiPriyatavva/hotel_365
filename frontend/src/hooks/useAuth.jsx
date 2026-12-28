import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { clearTokens, getAccessToken, saveTokens } from "../services/api.js";
import { restaurantApi } from "../services/restaurantApi.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    if (!getAccessToken()) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const profile = await restaurantApi.me();
      setUser(profile);
    } catch {
      clearTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const login = useCallback(async (email, password) => {
    const data = await restaurantApi.login({ email, password });
    saveTokens(data.access_token, data.refresh_token);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (email, password, fullName) => {
    const data = await restaurantApi.register({
      email,
      password,
      full_name: fullName || "",
    });
    saveTokens(data.access_token, data.refresh_token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await restaurantApi.logout();
    } catch {
      // ignore logout transport failure
    }
    clearTokens();
    setUser(null);
  }, []);

  const isOwner = Boolean(user && (user.role === "owner" || user.role === "admin"));

  return (
    <AuthContext.Provider value={{ user, loading, isOwner, login, register, logout, reload: loadSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { api } from "../lib/api.js";

const TOKEN_KEY = "ha_auth_token";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [user, setUser] = useState(null);
  const [team, setTeam] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  const persistSession = useCallback((nextToken, nextUser, nextTeam) => {
    if (nextToken) {
      localStorage.setItem(TOKEN_KEY, nextToken);
      setToken(nextToken);
    }
    setUser(nextUser || null);
    setTeam(nextTeam || null);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken("");
    setUser(null);
    setTeam(null);
  }, []);

  const refreshMe = useCallback(async (overrideToken) => {
    const activeToken = overrideToken ?? token;
    if (!activeToken) {
      setAuthLoading(false);
      return null;
    }
    try {
      const res = await api.authMe(activeToken);
      setUser(res.user);
      setTeam(res.team || null);
      return res;
    } catch {
      logout();
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, [token, logout]);

  useEffect(() => {
    refreshMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signup = useCallback(async (payload) => {
    const res = await api.authSignup(payload);
    persistSession(res.token, res.user, res.team);
    return res;
  }, [persistSession]);

  const login = useCallback(async (payload) => {
    const res = await api.authLogin(payload);
    persistSession(res.token, res.user, res.team);
    return res;
  }, [persistSession]);

  const registerForEvent = useCallback(async (payload) => {
    const res = await api.passRegister(token, payload);
    setUser(res.user);
    setTeam(res.team || null);
    return res;
  }, [token]);

  const createTeam = useCallback(async (payload) => {
    const res = await api.teamCreate(token, payload);
    setUser(res.user);
    setTeam(res.team || null);
    return res;
  }, [token]);

  const joinTeam = useCallback(async (payload) => {
    const res = await api.teamJoin(token, payload);
    setUser(res.user);
    setTeam(res.team || null);
    return res;
  }, [token]);

  const leaveTeam = useCallback(async () => {
    const res = await api.teamLeave(token);
    setUser(res.user);
    setTeam(res.team || null);
    return res;
  }, [token]);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        team,
        authLoading,
        isAuthenticated: Boolean(user),
        signup,
        login,
        logout,
        refreshMe,
        registerForEvent,
        createTeam,
        joinTeam,
        leaveTeam,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

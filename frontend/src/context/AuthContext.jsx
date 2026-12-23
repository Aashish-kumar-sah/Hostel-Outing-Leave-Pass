import { useEffect, useRef, useState } from "react";
import * as authApi from "../api/authApi.js";
import AuthContext from "./authContext.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const authVersion = useRef(0);

  useEffect(() => {
    let active = true;
    const requestVersion = authVersion.current;
    authApi
      .getCurrentUser()
      .then(({ user: currentUser }) => {
        if (active && authVersion.current === requestVersion) setUser(currentUser);
      })
      .catch((error) => {
        if (!active || authVersion.current !== requestVersion) return;
        setUser(null);
        if (error.status !== 401) setAuthError(error.message);
      })
      .finally(() => {
        if (active && authVersion.current === requestVersion) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function login(credentials) {
    authVersion.current += 1;
    setLoading(false);
    setAuthError("");
    const result = await authApi.login(credentials);
    setUser(result.user);
    return result.user;
  }

  async function register(details) {
    authVersion.current += 1;
    setLoading(false);
    setAuthError("");
    return authApi.register(details);
  }

  async function logout() {
    authVersion.current += 1;
    setLoading(false);
    setAuthError("");
    try {
      await authApi.logout();
      setUser(null);
    } catch (error) {
      setAuthError(error.message);
      throw error;
    }
  }

  function setCurrentUser(nextUser) {
    setUser(nextUser);
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, authError, login, register, logout, setCurrentUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

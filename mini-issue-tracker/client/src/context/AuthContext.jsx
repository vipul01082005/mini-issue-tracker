import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/auth.api.js';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { authApi.me().then(({ data }) => setUser(data.data.user)).catch(() => setUser(null)).finally(() => setLoading(false)); }, []);
  const login = async (payload) => { const { data } = await authApi.login(payload); setUser(data.data.user); return data.data.user; };
  const register = async (payload) => { const { data } = await authApi.register(payload); setUser(data.data.user); return data.data.user; };
  const logout = async () => { try { await authApi.logout(); } finally { setUser(null); } };
  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);

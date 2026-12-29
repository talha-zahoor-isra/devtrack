import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
const Ctx = createContext();
export const useApp = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!localStorage.getItem('token'));
  const [message, setMessage] = useState('');
  const toast = useCallback((m) => { setMessage(m); setTimeout(() => setMessage(''), 3500); }, []);
  useEffect(() => {
    if (!ready) api.get('/auth/me').then((r) => setUser(r.data)).catch((e) => toast(e.message)).finally(() => setReady(true));
  }, []);
  const signIn = async (mode, values) => {
    const { data } = await api.post(`/auth/${mode}`, values);
    localStorage.setItem('token', data.token);
    setUser(data.user);
  };
  const logout = () => { localStorage.removeItem('token'); setUser(null); };
  return (
    <Ctx.Provider value={{ user, setUser, ready, signIn, logout, toast }}>
      {children}
      {message && <div role="status" className="card fixed bottom-4 right-4 z-50 text-sm">{message}</div>}
    </Ctx.Provider>
  );
}

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../services/authApi.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('aq_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('aq_token');
    if (!token) {
      setLoading(false);
      return;
    }

    authApi.me()
      .then((currentUser) => {
        setUser(currentUser);
        localStorage.setItem('aq_user', JSON.stringify(currentUser));
      })
      .catch(() => {
        setUser(null);
        localStorage.removeItem('aq_token');
        localStorage.removeItem('aq_user');
      })
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      async login(email, password) {
        const data = await authApi.login(email, password);
        localStorage.setItem('aq_token', data.token);
        localStorage.setItem('aq_user', JSON.stringify(data.user));
        setUser(data.user);
      },
      logout() {
        localStorage.removeItem('aq_token');
        localStorage.removeItem('aq_user');
        setUser(null);
      },
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

import { createContext, useState, useEffect } from 'react';
import { login as apiLogin, register as apiRegister, updateProfile } from '../api';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('fraudguard_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('fraudguard_user');
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error(e);
      }
    }
    setLoading(false);
  }, [token]);

  const login = async (credentials) => {
    const data = await apiLogin(credentials);
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('fraudguard_token', data.token);
    localStorage.setItem('fraudguard_user', JSON.stringify(data.user));
  };

  const register = async (credentials) => {
    await apiRegister(credentials);
  };

  const update = async (details) => {
    const data = await updateProfile(details);
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('fraudguard_token', data.token);
    localStorage.setItem('fraudguard_user', JSON.stringify(data.user));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('fraudguard_token');
    localStorage.removeItem('fraudguard_user');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, update, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

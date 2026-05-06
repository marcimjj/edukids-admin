// hooks/useAdmin.js — autenticação e estado global do painel admin
import { useState, useEffect, createContext, useContext } from 'react';
import { adminLogin as apiLogin } from '../services/api';

// contexto global do admin
const AdminContext = createContext(null);

// provider que envolve toda a aplicação admin
export function AdminProvider({ children }) {
  // token JWT do admin, persistido no localStorage
  const [token, setToken] = useState(() =>
    localStorage.getItem('edukids_admin_token')
  );

  // dados do admin logado (email etc.)
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const saved = localStorage.getItem('edukids_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });

  const [loading, setLoading] = useState(false); // estado de carregamento
  const [error,   setError]   = useState('');    // mensagem de erro

  // faz login e salva token
  const login = async (email, password) => {
    setLoading(true);
    setError('');
    try {
      const res = await apiLogin(email, password);
      const { token: newToken, admin } = res.data;
      localStorage.setItem('edukids_admin_token', newToken); // persiste token
      localStorage.setItem('edukids_admin_user', JSON.stringify(admin)); // persiste user
      setToken(newToken);
      setAdminUser(admin);
      return true; // sucesso
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao fazer login');
      return false; // falhou
    } finally {
      setLoading(false);
    }
  };

  // faz logout — limpa tudo
  const logout = () => {
    localStorage.removeItem('edukids_admin_token');
    localStorage.removeItem('edukids_admin_user');
    setToken(null);
    setAdminUser(null);
  };

  const isAuthenticated = !!token; // true se tiver token

  return (
    <AdminContext.Provider value={{ isAuthenticated, adminUser, login, logout, loading, error }}>
      {children}
    </AdminContext.Provider>
  );
}

// hook para consumir o contexto
export function useAdmin() {
  return useContext(AdminContext);
}

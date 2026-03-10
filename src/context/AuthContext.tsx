//AuthContext.tsx

import { createContext, useContext, useState, useEffect } from 'react';

interface Admin {
  id: number;
  name: string;
  username: string;
  email: string;
  mobile: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  loading: boolean;
  admin: Admin | null;
  token: string | null;
  login: (token: string, adminData: Admin) => void;
  logout: () => void;
  getToken: () => string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem('authToken');
    const adminData = localStorage.getItem('adminData');

    if (storedToken && adminData) {
      setToken(storedToken);
      setAdmin(JSON.parse(adminData));
      setIsAuthenticated(true);
    } else {
      setToken(null);
      setAdmin(null);
      setIsAuthenticated(false);
    }

    setLoading(false);
  }, []);

  const login = (newToken: string, adminData: Admin) => {
    localStorage.setItem('authToken', newToken);
    localStorage.setItem('adminData', JSON.stringify(adminData));
    setToken(newToken);
    setAdmin(adminData);
    setIsAuthenticated(true);
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('adminData');
    setToken(null);
    setAdmin(null);
    setIsAuthenticated(false);
  };

  const getToken = (): string | null => {
    return token || localStorage.getItem('authToken');
  };

  return (
    <AuthContext.Provider value={{
      isAuthenticated,
      loading,
      admin,
      token,
      login,
      logout,
      getToken
    }}>
      {children}
    </AuthContext.Provider>
  );
};
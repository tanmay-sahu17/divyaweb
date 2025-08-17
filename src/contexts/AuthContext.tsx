
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import Cookies from 'js-cookie';

interface AuthContextType {
  isLoggedIn: boolean;
  token: string | null;
  role: string | null;
  login: (token: string, role: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);

  // Always sync state with cookies on mount and when cookies change
  useEffect(() => {
    const syncFromCookies = () => {
      const cookieToken = Cookies.get('token');
      const cookieRole = Cookies.get('role');
      console.log('Cookie check:', { cookieToken, cookieRole });
      if (cookieToken && cookieRole) {
        setToken(cookieToken);
        setRole(cookieRole);
        setIsLoggedIn(true);
      } else {
        setToken(null);
        setRole(null);
        setIsLoggedIn(false);
      }
    };
    syncFromCookies();
    // Listen for cookie changes (in case of multi-tab)
    window.addEventListener('focus', syncFromCookies);
    // Also check on every mount (for hard refresh)
    return () => window.removeEventListener('focus', syncFromCookies);
  }, []);

  const login = (newToken: string, newRole: string) => {
    Cookies.set('token', newToken, { expires: 2 }); // 2 days expiry
    Cookies.set('role', newRole, { expires: 2 });
    setToken(newToken);
    setRole(newRole);
    setIsLoggedIn(true);
  };

  const logout = () => {
    Cookies.remove('token');
    Cookies.remove('role');
    setToken(null);
    setRole(null);
    setIsLoggedIn(false);
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

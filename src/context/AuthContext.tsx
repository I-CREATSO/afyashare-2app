import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import * as AuthService from '@/services/AuthService';
import type { User } from '@/services/AuthService';
import { DEV_AUTH_BYPASS, MOCK_DEV_USER } from '@/config/devConfig';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (
    email: string,
    password: string,
    role: 'donor' | 'pharmacy',
    pharmacyName?: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  loading: boolean;
  // Helper: Check if auth is required for an action
  isAuthRequired: (action: 'search' | 'donate' | 'view') => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    // 🔓 DEV MODE BYPASS: Auto-inject mock admin user
    if (DEV_AUTH_BYPASS) {
      setUser(MOCK_DEV_USER);
      setLoading(false);
      return;
    }
    
    const currentUser = AuthService.getCurrentUser();
    setUser(currentUser);
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const result = AuthService.login(email, password);
    if (result.success && result.user) {
      setUser(result.user);
    }
    return { success: result.success, error: result.error };
  };

  const register = async (
    email: string,
    password: string,
    role: 'donor' | 'pharmacy' = 'donor', // Default to donor
    pharmacyName?: string
  ) => {
    const result = AuthService.signup(email, password, role, pharmacyName);
    if (result.success && result.user) {
      setUser(result.user);
    }
    return { success: result.success, error: result.error };
  };

  const logout = () => {
    // 🔓 DEV MODE BYPASS: Prevent logout in dev mode
    if (DEV_AUTH_BYPASS) {
      console.warn('⚠️ DEV MODE: Logout disabled - auth bypass is active');
      return;
    }
    
    AuthService.logout();
    setUser(null);
  };

  // Check if authentication is required for an action
  const isAuthRequired = (action: 'search' | 'donate' | 'view'): boolean => {
    // Seeker: Never needs auth (can search and view freely)
    // Donor: Needs auth ONLY when donating
    // Pharmacy/Charity: Always needs auth
    
    if (action === 'search' || action === 'view') {
      return false; // Anyone can search and view
    }
    
    if (action === 'donate') {
      return true; // Must be authenticated to donate
    }
    
    return false;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        login,
        register,
        logout,
        loading,
        isAuthRequired,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

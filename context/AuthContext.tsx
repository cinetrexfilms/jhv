import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { User } from '../types';
import { db, setAuthToken } from '../utils/db';
import { storage } from '../utils/storage';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  login: (email: string, password: string) => Promise<boolean>;
  loginWithGoogle: () => Promise<boolean>;
  signup: (userData: Omit<User, 'id' | 'joinedDate' | 'orders'>) => Promise<boolean>;
  logout: () => void;
  refreshUser: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // --- INTERNAL HELPER: Centralized Session Persistence ---
  const persistSession = useCallback((userData: User) => {
    // 1. Update State
    setUser(userData);
    
    // 2. Persist to Storage
    storage.setUser(userData);
    
    // 3. Handle Token & API Header
    if (userData.token) {
      storage.setToken(userData.token);
      setAuthToken(userData.token);
    }
  }, []);

  const clearSession = useCallback(() => {
    // 1. Clear State
    setUser(null);
    
    // 2. Clear Storage
    storage.removeUser();
    storage.removeToken();
    
    // 3. Clear API Header
    setAuthToken(null);
  }, []);

  // --- Initialization ---
  useEffect(() => {
    const initAuth = async () => {
        const token = storage.getToken();
        const storedUser = storage.getUser();
        
        if (token && storedUser) {
            try {
                // Optimistically set token for immediate API calls
                setAuthToken(token);
                
                // Validate session with backend
                const validatedUser = await db.validateSession(token);
                
                if (validatedUser) {
                    // Session Valid: Update with fresh data from server
                    persistSession(validatedUser as User);
                } else {
                    // Session Invalid: Cleanup
                    console.warn("Session expired or invalid.");
                    clearSession();
                }
            } catch (error) {
                console.error("Auth initialization check failed", error);
                // On network error, we might want to keep the local user state 
                // but strictly speaking, if we can't validate, we might risk using stale token.
                // For this strict implementation, we assume if validation fails, we logout.
                clearSession();
            }
        } else {
            // Ensure clean state if no artifacts found
            clearSession();
        }
        
        setIsLoading(false);
    };

    initAuth();
  }, [persistSession, clearSession]);

  const refreshUser = () => {
    const currentUser = storage.getUser();
    if (currentUser) {
        setUser(currentUser);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
        const loggedInUser = await db.loginUser(email, password);
        if (loggedInUser) {
          persistSession(loggedInUser as User);
          setIsLoading(false);
          return true;
        }
    } catch (error) {
        console.error("Login failed", error);
    }
    setIsLoading(false);
    return false;
  };

  const loginWithGoogle = async (): Promise<boolean> => {
    setIsLoading(true);
    // Placeholder for Google Auth Logic
    const mockGoogleUser = { email: "alex.mercer@gmail.com", name: "Alex Mercer" };

    try {
        const loggedInUser = await db.loginUserWithGoogle(mockGoogleUser.email, mockGoogleUser.name) as any;
        if (loggedInUser) {
            persistSession(loggedInUser as User);
            setIsLoading(false);
            return true;
        }
    } catch (error) {
        console.error("Google login failed", error);
    }
    setIsLoading(false);
    return false;
  };

  const signup = async (userData: Omit<User, 'id' | 'joinedDate' | 'orders'>): Promise<boolean> => {
    setIsLoading(true);
    try {
        const exists = await db.checkUserExists(userData.email);
        if (exists) {
          setIsLoading(false);
          return false;
        }

        const newUser = await db.registerUser(userData);
        if (newUser) {
            persistSession(newUser as unknown as User);
            setIsLoading(false);
            return true;
        }
    } catch (error) {
        console.error("Signup failed", error);
    }
    setIsLoading(false);
    return false;
  };

  const logout = async () => {
    try {
      // Attempt server-side notification
      await db.logoutUser();
    } catch (e) {
      console.warn("Server logout failed (likely offline)", e);
    }
    // Always clear local session
    clearSession();
  };

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      isAuthModalOpen,
      openAuthModal: () => setIsAuthModalOpen(true),
      closeAuthModal: () => setIsAuthModalOpen(false),
      login,
      loginWithGoogle,
      signup,
      logout,
      refreshUser
    }}>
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
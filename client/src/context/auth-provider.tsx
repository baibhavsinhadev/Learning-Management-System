import type { AuthMode, User } from "@/types";
import { useEffect, useState, type ReactNode } from "react";
import { AuthContext } from "@/context/auth-context";
import { DUMMY_USER } from "@/assets/assets";

interface AuthProviderProps {
  children: ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    const checkUser = () => {
      // TODO: Replace with authenticated user API
      setUser(DUMMY_USER);
      setIsAuthLoading(false);
    };

    checkUser();
  }, []);

  const openAuthModal = (mode: AuthMode = "login") => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const login = (authenticatedUser: User) => {
    setUser(authenticatedUser);
    closeAuthModal();
  };

  const logout = () => {
    setUser(null);
    closeAuthModal();
  };

  const value = {
    user,
    authMode,
    isAuthModalOpen,
    isAuthLoading,
    setAuthMode,
    openAuthModal,
    closeAuthModal,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

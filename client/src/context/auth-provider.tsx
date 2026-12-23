import type { AuthMode, User } from "@/types";
import { useEffect, useState, type ReactNode } from "react";

import { authService } from "@/features/auth/services/auth.service";

import { AuthContext } from "./auth-context";

interface AuthProviderProps {
  children: ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void authService
      .getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setIsAuthLoading(false);
      });
    return () => {
      active = false;
    };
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

  const logout = async () => {
    await authService.logout();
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

import type { AuthMode, User } from "@/types";
import { useEffect, useState, type ReactNode } from "react";

import { authService } from "@/features/auth/services/auth.service";

import { subscribeAuth } from "@/lib/api-client";
import { toast } from "sonner";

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
    const unsubscribe = subscribeAuth(setUser);
    void authService
      .getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch((error: unknown) => {
        if (active) {
          setUser(null);
          toast.error(
            error instanceof Error
              ? error.message
              : "Unable to restore session.",
          );
        }
      })
      .finally(() => {
        if (active) setIsAuthLoading(false);
      });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const openAuthModal = (mode: AuthMode = "login") => {
    if (isAuthLoading) return;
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

  const logout = async (
    scope: "current" | "all" = "current",
  ): Promise<void> => {
    await authService.logout(scope);

    setUser(null);

    toast.success(
      scope === "all"
        ? "Signed out of all devices successfully."
        : "Signed out successfully.",
    );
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

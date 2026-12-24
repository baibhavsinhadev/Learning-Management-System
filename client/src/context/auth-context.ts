import type { User, AuthMode } from "@/types";
import { createContext } from "react";

export interface AuthContextType {
  user: User | null;

  authMode: AuthMode;

  isAuthLoading: boolean;
  isAuthModalOpen: boolean;

  setAuthMode: (mode: AuthMode) => void;

  openAuthModal: (mode?: AuthMode) => void;
  closeAuthModal: () => void;

  login: (user: User) => void;
  logout: (scope?: "current" | "all") => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | null>(null);

import { createContext } from "react";
import type { DUMMY_USER } from "@/assets/assets";

export type User = typeof DUMMY_USER;
export type AuthMode = "login" | "register";

export interface AuthContextType {
  user: User | null;

  authMode: AuthMode;
  
  isAuthLoading: boolean;
  isAuthModalOpen: boolean;

  setAuthMode: (mode: AuthMode) => void;

  openAuthModal: (mode?: AuthMode) => void;
  closeAuthModal: () => void;

  login: (user: User) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

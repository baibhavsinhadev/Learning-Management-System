import { useLocation } from "react-router-dom";

import Toaster from "@/components/ui/toaster";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

import AuthModal from "@/features/auth/components/AuthModal";

import AppRouter from "@/routes/AppRouter";

import useAuth from "./hooks/use-auth";

export default function App() {
  const location = useLocation();
  const isPlayer = location.pathname.startsWith("/learn/");

  const { isAuthModalOpen } = useAuth();

  return (
    <div
      className={`flex flex-col bg-white font-urbanist ${isPlayer ? "h-screen overflow-hidden" : "min-h-screen"}`}
    >
      <Toaster />
      {isAuthModalOpen && <AuthModal />}
      <Navbar />

      <main
        className={`flex-1 ${isPlayer ? "h-full min-h-0 overflow-hidden" : ""}`}
      >
        <AppRouter />
      </main>

      {!isPlayer && <Footer />}
    </div>
  );
}

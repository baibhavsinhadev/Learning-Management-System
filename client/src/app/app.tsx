import { useLocation } from "react-router-dom";

import Toaster from "@/components/ui/toaster";

import Navbar from "@/layouts/components/navbar";
import Footer from "@/layouts/components/footer";

import AuthModal from "@/features/auth/components/auth-modal";
import useAuth from "@/hooks/use-auth";
import AppRouter from "./router";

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

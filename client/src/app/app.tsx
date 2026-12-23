import ErrorBoundary from "@/components/common/error-boundary";
import { useLocation } from "react-router-dom";

import Toaster from "@/components/ui/toaster";
import useAuth from "@/hooks/use-auth";
import Footer from "@/layouts/components/footer";
import Navbar from "@/layouts/components/navbar";

import AuthModal from "@/features/auth/components/auth-modal";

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
        <ErrorBoundary>
          <AppRouter />
        </ErrorBoundary>
      </main>

      {!isPlayer && <Footer />}
    </div>
  );
}

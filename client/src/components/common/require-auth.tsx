import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import useAuth from "@/hooks/use-auth";

export default function RequireAuth({
  children,
  instructor = false,
}: {
  children: ReactNode;
  instructor?: boolean;
}) {
  const { user, isAuthLoading, openAuthModal } = useAuth();
  if (isAuthLoading)
    return (
      <div role="status" className="p-8 text-center">
        Restoring session…
      </div>
    );
  if (!user)
    return (
      <div className="p-12 text-center">
        <h1 className="mb-4">Sign in to continue</h1>
        <button
          className="btn-cta-primary"
          onClick={() => openAuthModal("login")}
        >
          Sign In
        </button>
      </div>
    );
  if (instructor && user.role !== "instructor" && user.role !== "admin")
    return (
      <div className="p-12 text-center">
        <h1 className="mb-4">Instructor access required</h1>
        <Link to="/">Return home</Link>
      </div>
    );
  return children;
}

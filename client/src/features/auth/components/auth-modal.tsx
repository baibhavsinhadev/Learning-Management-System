import { useRef, useState } from "react";

import {
  XIcon,
  EyeIcon,
  EyeOffIcon,
  ArrowRightIcon,
  LoaderCircleIcon,
} from "lucide-react";

import type { AuthErrors, AuthFields } from "@/types";

import { authService } from "../services/auth.service";
import { toast } from "sonner";
import { ApiError } from "@/lib/api-client";

import FloatingInput from "@/components/ui/floating-input";
import ROLE_OPTIONS from "@/data/auth";
import useAuth from "@/hooks/use-auth";
import useOutsideClick from "@/hooks/use-outside-click";
import useScrollLock from "@/hooks/use-scroll-lock";
import { validateAuth, validateAuthField } from "@/lib/auth-validation";

export default function AuthModal() {
  const {
    user,
    authMode,
    setAuthMode,
    isAuthModalOpen,
    closeAuthModal,
    login,
  } = useAuth();

  const modalRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [role, setRole] = useState<"student" | "instructor">("student");

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [errors, setErrors] = useState<AuthErrors>({});
  const [touched, setTouched] = useState<
    Partial<Record<keyof AuthFields, boolean>>
  >({});

  const handleBlur = (field: keyof AuthFields, value: string) => {
    setTouched((prev) => ({
      ...prev,
      [field]: true,
    }));

    setErrors((prev) => ({
      ...prev,
      [field]: validateAuthField(field, value, authMode),
    }));
  };

  const handleChange = (field: keyof AuthFields, value: string) => {
    switch (field) {
      case "name":
        setName(value);
        break;
      case "email":
        setEmail(value);
        break;
      case "password":
        setPassword(value);
        break;
    }

    if (touched[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: validateAuthField(field, value, authMode),
      }));
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;

    const validationErrors = validateAuth({ name, email, password }, authMode);

    setErrors(validationErrors);
    setTouched({
      name: true,
      email: true,
      password: true,
    });

    if (Object.keys(validationErrors).length > 0) return;
    setIsLoading(true);

    try {
      const authenticatedUser =
        authMode === "register"
          ? await authService.register({ name, email, password, role })
          : await authService.login({ email, password });
      setPassword("");
      login(authenticatedUser);
      toast.success(
        authMode === "register"
          ? "Account created successfully."
          : "Signed in successfully.",
      );
    } catch (error) {
      if (error instanceof ApiError) {
        const fields: AuthErrors = {};
        for (const field of ["name", "email", "password"] as const) {
          const message = error.errors?.[field]?.[0];
          if (message) fields[field] = message;
        }
        setErrors(fields);
      }
      toast.error(
        error instanceof Error ? error.message : "Unable to authenticate",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleModeChange = (mode: "login" | "register") => {
    if (isLoading || mode === authMode) return;

    setAuthMode(mode);
    setErrors({});
    setTouched({});
    setShowPassword(false);
  };

  const isOpen = isAuthModalOpen && !user;

  useOutsideClick(modalRef, closeAuthModal, isOpen && !isLoading);
  useScrollLock(isOpen);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop">
      <div
        ref={modalRef}
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label={authMode === "login" ? "Sign in" : "Create account"}
      >
        <img src="/logo.svg" alt="Logo" className="mt-6 mb-10 h-8 w-full" />

        <button
          type="button"
          onClick={closeAuthModal}
          disabled={isLoading}
          aria-label="Close authentication modal"
          className="absolute top-4 right-4 rounded-md p-1.5"
        >
          <XIcon className="size-4" />
        </button>

        {/* Tabs */}
        <div className="relative mb-5 grid grid-cols-2 rounded-lg border border-zinc-200 bg-zinc-100 p-1">
          <div
            aria-hidden="true"
            className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-md border border-zinc-200 bg-white shadow-xs transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              authMode === "register" ? "translate-x-full" : "translate-x-0"
            }`}
          />

          <button
            type="button"
            onClick={() => handleModeChange("login")}
            aria-pressed={authMode === "login"}
            className={`relative z-10 rounded-md py-2 text-xs font-semibold transition-colors duration-300 ${
              authMode === "login"
                ? "text-primary"
                : "text-secondary/65 hover:text-secondary"
            }`}
          >
            Sign In
          </button>

          <button
            type="button"
            onClick={() => handleModeChange("register")}
            aria-pressed={authMode === "register"}
            className={`relative z-10 rounded-md py-2 text-xs font-semibold transition-colors duration-300 ${
              authMode === "register"
                ? "text-primary"
                : "text-secondary/65 hover:text-secondary"
            }`}
          >
            Create Account
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="space-y-3.5">
          {authMode === "register" && (
            <FloatingInput
              label="Full Name"
              type="text"
              value={name}
              error={errors.name}
              onChange={(e) => handleChange("name", e.target.value)}
              onBlur={() => handleBlur("name", name)}
              autoComplete="name"
              disabled={isLoading}
              required
            />
          )}

          <FloatingInput
            label="Email Address"
            type="email"
            value={email}
            error={errors.email}
            onChange={(e) => handleChange("email", e.target.value)}
            onBlur={() => handleBlur("email", email)}
            autoComplete="email"
            disabled={isLoading}
            required
          />

          <div className="relative">
            <FloatingInput
              label="Password"
              type={showPassword ? "text" : "password"}
              value={password}
              error={errors.password}
              onChange={(e) => handleChange("password", e.target.value)}
              onBlur={() => handleBlur("password", password)}
              autoComplete={
                authMode === "login" ? "current-password" : "new-password"
              }
              className="pr-10"
              disabled={isLoading}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="floating-password-toggle"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOffIcon className="size-4" />
              ) : (
                <EyeIcon className="size-4" />
              )}
            </button>
          </div>

          {authMode === "register" && (
            <fieldset className="auth-role-field" disabled={isLoading}>
              <legend className="auth-role-label">I want to:</legend>

              <div className="auth-role-selector">
                {/* Sliding Indicator */}
                <span
                  aria-hidden="true"
                  className={`auth-role-indicator ${
                    role === "instructor" ? "translate-x-full" : "translate-x-0"
                  }`}
                />

                {ROLE_OPTIONS.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRole(value)}
                    aria-pressed={role === value}
                    className={`auth-role-option ${
                      role === value ? "auth-role-option-active" : ""
                    }`}
                  >
                    <Icon className="size-4 shrink-0" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              <p className="auth-role-description" aria-live="polite">
                {
                  ROLE_OPTIONS.find((option) => option.value === role)
                    ?.description
                }
              </p>
            </fieldset>
          )}

          <button
            type="submit"
            disabled={isLoading}
            aria-busy={isLoading}
            className="btn-auth group"
          >
            {isLoading ? (
              <>
                <LoaderCircleIcon className="size-4 animate-spin motion-reduce:animate-none" />

                <span>
                  {authMode === "login"
                    ? "Signing in..."
                    : "Creating account..."}
                </span>
              </>
            ) : (
              <>
                <span>
                  {authMode === "login" ? "Sign In" : "Create Account"}
                </span>

                <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

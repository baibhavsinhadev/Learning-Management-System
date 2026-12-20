import { useState } from "react";
import { DUMMY_USER } from "@/assets/assets";
import {
  XIcon,
  EyeIcon,
  EyeOffIcon,
  ArrowRightIcon,
  LoaderCircleIcon,
} from "lucide-react";

import {
  validateAuth,
  validateAuthField,
  type AuthErrors,
  type AuthFields,
} from "@/lib/auth-validation";

import FloatingInput from "@/components/ui/floating-input";

const AuthModal = () => {
  const [user, setUser] = useState();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [role, setRole] = useState<"student" | "instructor">("student");
  const [authMode, setAuthMode] = useState<"login" | "register">("login");

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [errors, setErrors] = useState<AuthErrors>({});
  const [touched, setTouched] = useState<
    Partial<Record<keyof AuthFields, boolean>>
  >({});

  if (!isAuthModalOpen) return null;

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
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setUser(DUMMY_USER as any);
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

  if (user) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <img src="/logo.svg" alt="Logo" className="h-8 w-full mb-10 mt-6" />

        <button
          onClick={() => setIsAuthModalOpen(false)}
          className="absolute top-4 right-4 p-1.5 rounded-md"
        >
          <XIcon className="size-4" />
        </button>

        {/* Tabs */}
        <div className="relative grid grid-cols-2 p-1 mb-5 rounded-lg bg-zinc-100 border border-zinc-200">
          <div
            aria-hidden="true"
            className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-md bg-white border border-zinc-200 shadow-xs transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]  motion-reduce:transition-none ${
              authMode === "register" ? "translate-x-full" : "translate-x-0"
            }`}
          />

          <button
            type="button"
            onClick={() => handleModeChange("login")}
            aria-pressed={authMode === "login"}
            className={`relative z-10 py-2 text-xs font-semibold rounded-md transition-colors duration-300 ${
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
            className={`relative z-10 py-2 text-xs font-semibold rounded-md transition-colors duration-300 ${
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
};

export default AuthModal;

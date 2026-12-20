export type AuthMode = "login" | "register";

export interface AuthFields {
  name: string;
  email: string;
  password: string;
}

export type AuthErrors = Partial<Record<keyof AuthFields, string>>;

export const validateAuthField = (
  field: keyof AuthFields,
  value: string,
  mode: AuthMode,
): string => {
  switch (field) {
    case "name":
      if (mode === "login") return "";
      if (!value.trim()) return "Full name is required.";
      if (value.trim().length < 2) return "Name must be at least 2 characters.";
      return "";

    case "email":
      if (!value.trim()) return "Email address is required.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))
        return "Enter a valid email address.";
      return "";

    case "password":
      if (!value) return "Password is required.";
      if (mode === "register" && value.length < 8)
        return "Password must be at least 8 characters.";
      return "";

    default:
      return "";
  }
};

export const validateAuth = (
  fields: AuthFields,
  mode: AuthMode,
): AuthErrors => {
  const errors: AuthErrors = {};

  (Object.keys(fields) as (keyof AuthFields)[]).forEach((field) => {
    const error = validateAuthField(field, fields[field], mode);

    if (error) errors[field] = error;
  });

  return errors;
};

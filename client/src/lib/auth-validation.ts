import type { AuthMode, AuthFields, AuthErrors } from "@/types";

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
      if (value.trim().length > 100)
        return "Name must not exceed 100 characters.";
      return "";

    case "email":
      if (!value.trim()) return "Email address is required.";
      if (value.trim().length > 254) return "Email is too long.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))
        return "Enter a valid email address.";
      return "";

    case "password":
      if (!value) return "Password is required.";
      if (mode === "register" && [...value].length < 12)
        return "Password must be at least 12 characters.";
      if (new TextEncoder().encode(value).length > 72)
        return "Password must not exceed 72 UTF-8 bytes.";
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

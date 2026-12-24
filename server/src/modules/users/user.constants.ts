export const USER_LIMITS = {
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 100,

  EMAIL_MAX_LENGTH: 254,

  PASSWORD_MIN_LENGTH: 12,
  PASSWORD_MAX_BYTES: 72,
} as const;

export const USER_COLLECTION = "users";
export const USER_MODEL_NAME = "user";

export const USER_ACCOUNT_FIELDS = [
  "_id",
  "name",
  "email",
  "role",
  "created_at",
  "updated_at",
].join(" ");

import "dotenv/config";
import { z } from "zod";

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),

    PORT: z.coerce.number().int().min(1).max(65535).default(5000),

    API_PREFIX: z
      .string()
      .regex(/^\/[a-zA-Z0-9/_-]+$/)
      .default("/api/v1"),

    CLIENT_URL: z
      .url()
      .refine((value) => {
        const url = new URL(value);

        return (
          ["http:", "https:"].includes(url.protocol) && url.origin === value
        );
      }, "CLIENT_URL must be an HTTP or HTTPS origin.")
      .default("http://localhost:5173"),

    LOG_LEVEL: z
      .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
      .default("info"),

    MONGODB_URI: z
      .string()
      .regex(/^mongodb(\+srv)?:\/\/.+$/, "Invalid MongoDB connection string."),

    JWT_ACCESS_SECRET: z.string().min(64),

    JWT_REFRESH_SECRET: z.string().min(64),

    JWT_ACCESS_EXPIRES_IN: z.coerce.number().int().positive().default(900),

    JWT_REFRESH_EXPIRES_IN: z.coerce.number().int().positive().default(604800),

    BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(10).max(14).default(12),

    CLOUDINARY_CLOUD_NAME: z.string().trim().default(""),

    CLOUDINARY_API_KEY: z.string().trim().default(""),

    CLOUDINARY_API_SECRET: z.string().trim().default(""),
  })
  .superRefine((data, context) => {
    if (data.JWT_ACCESS_SECRET === data.JWT_REFRESH_SECRET) {
      context.addIssue({
        code: "custom",
        path: ["JWT_REFRESH_SECRET"],
        message: "Access and refresh token secrets must be different.",
      });
    }

    if (data.JWT_REFRESH_EXPIRES_IN <= data.JWT_ACCESS_EXPIRES_IN) {
      context.addIssue({
        code: "custom",
        path: ["JWT_REFRESH_EXPIRES_IN"],
        message: "Refresh tokens must outlive access tokens.",
      });
    }

    if (
      data.NODE_ENV === "production" &&
      !data.CLIENT_URL.startsWith("https://")
    ) {
      context.addIssue({
        code: "custom",
        path: ["CLIENT_URL"],
        message: "Production frontend URL must use HTTPS.",
      });
    }

    const cloudinaryKeys = [
      "CLOUDINARY_CLOUD_NAME",
      "CLOUDINARY_API_KEY",
      "CLOUDINARY_API_SECRET",
    ] as const;

    const hasCloudinaryCredentials = cloudinaryKeys.some((key) =>
      Boolean(data[key]),
    );

    if (data.NODE_ENV === "production" || hasCloudinaryCredentials) {
      for (const key of cloudinaryKeys) {
        if (!data[key]) {
          context.addIssue({
            code: "custom",
            path: [key],
            message: "Cloudinary credential is required.",
          });
        }
      }
    }
  });

const result = envSchema.safeParse(process.env);
if (!result.success) {
  const invalidKeys = [
    ...new Set(result.error.issues.map((issue) => issue.path.join("."))),
  ];

  throw new Error(
    `Invalid environment configuration:\n${invalidKeys
      .map((key) => `- ${key}`)
      .join("\n")}`,
  );
}

export type Env = z.infer<typeof envSchema>;

export const env: Readonly<Env> = Object.freeze(result.data);

export const isDevelopment = env.NODE_ENV === "development";
export const isProduction = env.NODE_ENV === "production";
export const isTest = env.NODE_ENV === "test";

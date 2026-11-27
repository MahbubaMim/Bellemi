import { z } from "zod";

// NOTE: No real secrets live in this file. Real values must be provided via
// environment variables (.env locally, hosting dashboard in production).
// The fallbacks below are harmless development-only placeholders.
export const DEV_ONLY_AUTH_SECRET = "dev-only-insecure-secret-set-AUTH_SECRET-in-env";

const envSchema = z.object({
  DATABASE_URL: z
    .string()
    .default("postgresql://username:password@localhost:5432/your_database_name?schema=public"),
  AUTH_SECRET: z
    .string()
    .min(16, "AUTH_SECRET must be at least 16 characters long")
    .default(DEV_ONLY_AUTH_SECRET),
  NEXTAUTH_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  ADMIN_EMAIL: z.string().email().default("admin@example.com"),
  ADMIN_PASSWORD: z.string().min(8).optional(),
  ADMIN_NAME: z.string().default("Belle'Mi Admin"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  BKASH_MERCHANT_NUMBER: z.string().default("01XXXXXXXXX"),
  NAGAD_MERCHANT_NUMBER: z.string().default("01XXXXXXXXX"),
  ROCKET_MERCHANT_NUMBER: z.string().default("01XXXXXXXXX"),
});

export const env = envSchema.parse(process.env);

if (env.NODE_ENV === "production" && env.AUTH_SECRET === DEV_ONLY_AUTH_SECRET) {
  console.warn("[security] AUTH_SECRET is not set in production. Set a strong random value immediately.");
}

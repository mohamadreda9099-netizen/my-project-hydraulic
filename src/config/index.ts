import type { AppConfig } from "@/config/types";

// All settings in one place. Next.js already loads .env, so no dotenv needed.
const config: AppConfig = {
  isDev: process.env.NODE_ENV === "development",
  logDir: process.env.LOG_DIR || "./logs",
  auth: {
    // read when first used, so a missing secret gives a clear error
    get jwtSecret() {
      const secret = process.env.JWT_SECRET;
      if (!secret || secret.length < 16) {
        throw new Error("JWT_SECRET must be set in .env (16+ characters)");
      }
      return secret;
    },
    tokenExpiresInSeconds: Number(process.env.JWT_EXPIRES_IN_SECONDS) || 3600,
  },
};

export default config;

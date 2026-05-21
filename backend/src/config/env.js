import dotenv from "dotenv";
dotenv.config();

// Kötelező environment változók — ha hiányoznak, az app azonnal álljon le
if (!process.env.JWT_SECRET) {
  throw new Error(
    "JWT_SECRET environment variable is required. Add it to backend/.env"
  );
}

export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: process.env.PORT || 5000,
  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:3000",
  DB_USER: process.env.DB_USER || "postgres",
  DB_HOST: process.env.DB_HOST || "localhost",
  DB_NAME: process.env.DB_NAME || "interview_game",
  DB_PASSWORD: process.env.DB_PASSWORD || "password",
  DB_PORT: Number(process.env.DB_PORT || 5432),

  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
};
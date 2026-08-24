import dotenv from "dotenv";
dotenv.config();

const NODE_ENV = process.env.NODE_ENV || "development";
const isProduction = NODE_ENV === "production";

function isMissing(value) {
  return value === undefined || value === null || value.trim() === "";
}


function requiredInProd(name, devFallback) {
  const value = process.env[name];
  if (isMissing(value)) {
    if (isProduction) {
      throw new Error(
        `${name} environment variable is required in production. ` +
          `Set it in your environment (no insecure default is used in prod).`
      );
    }
    return devFallback;
  }
  return value;
}

if (isMissing(process.env.JWT_SECRET)) {
  throw new Error(
    "JWT_SECRET environment variable is required. Add it to backend/.env"
  );
}

export const env = {
  NODE_ENV,
  PORT: Number(process.env.PORT || 5000),

  FRONTEND_URL: requiredInProd("FRONTEND_URL", "http://localhost:3000"),

  DB_USER: requiredInProd("DB_USER", "postgres"),
  DB_HOST: requiredInProd("DB_HOST", "localhost"),
  DB_NAME: requiredInProd("DB_NAME", "interview_game"),
  DB_PASSWORD: requiredInProd("DB_PASSWORD", "password"),
  DB_PORT: Number(process.env.DB_PORT || 5432),
  DB_SSL: String(process.env.DB_SSL).toLowerCase() === "true",

  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
};
import admin from "firebase-admin";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { env } from "./env.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Loads the Firebase service account from one of two sources:
//   1. FIREBASE_SERVICE_ACCOUNT_BASE64 env var (preferred, used in production)
//   2. a local firebase-service-account.json file (development fallback only)
function loadServiceAccount() {
  const base64 = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;

  // --- Source 1: base64-encoded JSON from the environment ---
  if (base64 && base64.trim() !== "") {
    try {
      const json = Buffer.from(base64, "base64").toString("utf-8");
      return JSON.parse(json);
    } catch (err) {
      throw new Error(
        "FIREBASE_SERVICE_ACCOUNT_BASE64 is set but could not be decoded/parsed. " +
          "Make sure it is the base64 of the full service account JSON, on a single line. " +
          `Original error: ${err.message}`
      );
    }
  }

  if (env.NODE_ENV === "production") {
    throw new Error(
      "FIREBASE_SERVICE_ACCOUNT_BASE64 environment variable is required in production."
    );
  }

  const serviceAccountPath = join(
    __dirname,
    "../../firebase-service-account.json"
  );
  try {
    return JSON.parse(readFileSync(serviceAccountPath, "utf-8"));
  } catch (err) {
    throw new Error(
      "Could not load Firebase credentials. In development, place a valid " +
        "firebase-service-account.json in the backend/ folder, or set " +
        `FIREBASE_SERVICE_ACCOUNT_BASE64. Original error: ${err.message}`
    );
  }
}

const serviceAccount = loadServiceAccount();

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

export const firebaseAuth = admin.auth();
export default admin;
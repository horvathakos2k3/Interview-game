import * as authRepo from "../repositories/auth.repo.js";
import { firebaseAuth } from "../config/firebase.js";
import { signToken } from "../utils/jwt.js";

// REGISTER — Firebase user szinkronizálása a saját DB-vel
export const register = async (req, res, next) => {
  try {
    const { email, fullName, firebaseUid } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();
    const normalizedFullName = fullName?.trim();

    // Alap validáció
    if (!normalizedEmail || !normalizedFullName || !firebaseUid) {
      return res.status(400).json({
        success: false,
        message: "Minden mező kötelező (email, fullName, firebaseUid)",
      });
    }

    if (!normalizedEmail.includes("@")) {
      return res.status(400).json({
        success: false,
        message: "Érvénytelen email cím",
      });
    }

    // Ellenőrizzük, hogy a firebaseUid valóban létezik Firebase-ben
    let firebaseUser;
    try {
      firebaseUser = await firebaseAuth.getUser(firebaseUid);
} catch (err) {
  console.error("Firebase getUser hiba:", err);
  console.error("Próbált firebaseUid:", firebaseUid);
  return res.status(400).json({
    success: false,
    message: "Érvénytelen Firebase azonosító: " + err.message,
  });
}

    // Védelem: a frontendtől kapott email egyezzen a Firebase-ben tárolttal
    if (firebaseUser.email?.toLowerCase() !== normalizedEmail) {
      return res.status(400).json({
        success: false,
        message: "Az email nem egyezik a Firebase-ben regisztrálttal",
      });
    }

    // Már létezik a DB-ben?
    const existing = await authRepo.findUserByFirebaseUid(firebaseUid);
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Ez a felhasználó már regisztrálva van",
      });
    }

    // Új user beszúrása
    const newUser = await authRepo.createFirebaseUser({
      email: normalizedEmail,
      username: normalizedFullName,
      firebaseUid,
    });

    const token = signToken(newUser);

    res.json({
      success: true,
      message: "Sikeres regisztráció",
      data: {
        token,
        user: {
          id: newUser.id,
          email: newUser.email,
          username: newUser.username,
          role: newUser.role,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

// LOGIN — Firebase ID token verifikálása és saját JWT kiadása
export const login = async (req, res, next) => {
  try {
    // ID token a Bearer headerből
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Hiányzó Firebase ID token",
      });
    }

    const idToken = authHeader.split(" ")[1];

    // Token verifikálása Firebase-en keresztül
    let decoded;
    try {
      decoded = await firebaseAuth.verifyIdToken(idToken);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: "Érvénytelen vagy lejárt Firebase token",
      });
    }

    // Email verification kötelező
    if (!decoded.email_verified) {
      return res.status(403).json({
        success: false,
        message: "Erősítsd meg az email címed a belépéshez",
      });
    }

    // User keresése a saját DB-ben
    const user = await authRepo.findUserByFirebaseUid(decoded.uid);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "A felhasználó nincs regisztrálva a rendszerben",
      });
    }

    // Saját JWT kiadása — innentől minden további request ezzel megy
    const token = signToken(user);

    res.json({
      success: true,
      message: "Sikeres bejelentkezés",
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          role: user.role,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};
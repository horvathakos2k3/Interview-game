import { apiPost } from "./api";
import { auth } from "../firebase";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  reload,
  signOut,
} from "firebase/auth";

// REGISTER — Firebase user létrehozása + email verify + backend sync
export const registerUser = async ({ email, password, fullName }) => {
  // 1. Firebase user létrehozása
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );
  const firebaseUser = userCredential.user;

  // 2. Email megerősítő levél küldése
  await sendEmailVerification(firebaseUser);

  // 3. Backend sync — user mentése a saját DB-be
  try {
    await apiPost("/auth/register", {
      email,
      fullName,
      firebaseUid: firebaseUser.uid,
    });
  } catch (err) {
    // Ha a backend sync nem sikerül, a Firebase user már létrejött
    // Loggoljuk, hogy lássuk debug közben
    console.error("Backend sync hiba a regisztráció során:", err);
    await signOut(auth);
    throw new Error(
      "A regisztráció részben sikerült, de a backendre nem sikerült szinkronizálni: " +
        err.message
    );
  }

  // 4. Kijelentkeztetjük — a user előbb erősítse meg az emailjét
  await signOut(auth);

  return {
    success: true,
    message:
      "Sikeres regisztráció. Ellenőrizd az email fiókodat a megerősítéshez.",
  };
};

// LOGIN — Firebase signIn + email verify check + backend JWT csere
export const loginUser = async ({ email, password }) => {
  // 1. Firebase bejelentkezés
  const userCredential = await signInWithEmailAndPassword(
    auth,
    email,
    password
  );
  const firebaseUser = userCredential.user;

  // 2. Frissítsük a user állapotát (email verify státuszt)
  await reload(firebaseUser);

  // 3. Email verify kötelező
  if (!firebaseUser.emailVerified) {
    await signOut(auth);
    throw new Error("Erősítsd meg az email címed a belépéshez.");
  }

  // 4. ID token lekérése
  const idToken = await firebaseUser.getIdToken();

  // 5. Backend login — ID tokent Bearer headerben küldjük
  const result = await apiPost(
    "/auth/login",
    {},
    {
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    }
  );

  return result;
};
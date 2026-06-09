import { apiPost } from "./api";
import { auth } from "../firebase";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  reload,
  signOut,
} from "firebase/auth";

export const registerUser = async ({ email, password, fullName }) => {
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );
  const firebaseUser = userCredential.user;

  await sendEmailVerification(firebaseUser);

  try {
    await apiPost("/auth/register", {
      email,
      fullName,
      firebaseUid: firebaseUser.uid,
    });
  } catch (err) {
    console.error("Backend sync error during registration:", err);
    await signOut(auth);
    throw new Error(
      "Registration partially succeeded, but failed to synchronize with backend: " +
        err.message
    );
  }

  await signOut(auth);

  return {
    success: true,
    message:
      "Registration successful. Check your email to confirm.",
  };
};

export const loginUser = async ({ email, password }) => {
  const userCredential = await signInWithEmailAndPassword(
    auth,
    email,
    password
  );
  const firebaseUser = userCredential.user;

  await reload(firebaseUser);

  if (!firebaseUser.emailVerified) {
    await signOut(auth);
    throw new Error("Please verify your email address before logging in.");
  }

  const idToken = await firebaseUser.getIdToken();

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
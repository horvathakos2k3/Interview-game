import * as authRepo from "../repositories/auth.repo.js";
import { firebaseAuth } from "../config/firebase.js";
import { signToken } from "../utils/jwt.js";

export const register = async (req, res, next) => {
  try {
    const { email, fullName, firebaseUid } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();
    const normalizedFullName = fullName?.trim();

    if (!normalizedEmail || !normalizedFullName || !firebaseUid) {
      return res.status(400).json({
        success: false,
        message: "All fields are required (email, fullName, firebaseUid)",
      });
    }

    if (!normalizedEmail.includes("@")) {
      return res.status(400).json({
        success: false,
        message: "Invalid email address",
      });
    }

      let firebaseUser;
      try {
        firebaseUser = await firebaseAuth.getUser(firebaseUid);
      } catch (err) {
        return res.status(400).json({
          success: false,
          message: "Invalid Firebase UID",
        });
      }

    if (firebaseUser.email?.toLowerCase() !== normalizedEmail) {
      return res.status(400).json({
        success: false,
        message: "The email does not match the one registered in Firebase",
      });
    }

    const existing = await authRepo.findUserByFirebaseUid(firebaseUid);
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "The user is already registered",
      });
    }

    const newUser = await authRepo.createFirebaseUser({
      email: normalizedEmail,
      username: normalizedFullName,
      firebaseUid,
    });

    const token = signToken(newUser);

    res.json({
      success: true,
      message: "Registration successful",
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

export const login = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Missing Firebase ID token",
      });
    }

    const idToken = authHeader.split(" ")[1];

    let decoded;
    try {
      decoded = await firebaseAuth.verifyIdToken(idToken);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired Firebase token",
      });
    }

    if (!decoded.email_verified) {
      return res.status(403).json({
        success: false,
        message: "Verify your email address to log in",
      });
    }

    const user = await authRepo.findUserByFirebaseUid(decoded.uid);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "The user is not registered in the system",
      });
    }

    const token = signToken(user);

    res.json({
      success: true,
      message: "Login successful",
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
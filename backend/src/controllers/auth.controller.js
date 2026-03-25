import * as authRepo from "../repositories/auth.repo.js";
import bcrypt from "bcrypt";
import { signToken } from "../utils/jwt.js";

const SALT_ROUNDS = 10;

// REGISTER
export const register = async (req, res, next) => {
  try {
        const { email, password, fullName } = req.body;
        const normalizedEmail = email?.trim().toLowerCase();
        const normalizedFullName = fullName?.trim();
        
        if (!normalizedEmail || !password || !normalizedFullName) {
          return res.status(400).json({
            success: false,
            message: "Minden mező kötelező",
          });
        }
        if (!normalizedEmail.includes("@")) {
          return res.status(400).json({
            success: false,
            message: "Érvénytelen email cím",
          });
        }

        const existingUser = await authRepo.findUserByEmail(normalizedEmail);

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Ez az email már használatban van",
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const newUser = await authRepo.createUser({
      email: normalizedEmail,
      username: normalizedFullName,
      passwordHash,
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

// LOGIN
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: "Email és jelszó kötelező",
      });
    }

    if (!normalizedEmail.includes("@")) {
      return res.status(400).json({
        success: false,
        message: "Érvénytelen email cím",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "A jelszónak legalább 6 karakter hosszúnak kell lennie",
      });
    }

    const user = await authRepo.findUserByEmail(normalizedEmail);

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Hibás email vagy jelszó",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Hibás email vagy jelszó",
      });
    }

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
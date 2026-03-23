import * as authRepo from "../repositories/auth.repo.js";
import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

// REGISTER
export const register = async (req, res, next) => {
  try {
    const { email, password, fullName } = req.body;

    if (!email || !password || !fullName) {
      return res.status(400).json({
        success: false,
        message: "Minden mező kötelező",
      });
    }

    const existingUser = await authRepo.findUserByEmail(email);

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Ez az email már használatban van",
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const newUser = await authRepo.createUser({
      email,
      username: fullName,
      passwordHash,
    });

    res.json({
      success: true,
      message: "Sikeres regisztráció",
      data: newUser,
    });
  } catch (err) {
    next(err);
  }
};

// LOGIN
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await authRepo.findUserByEmail(email);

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

    res.json({
      success: true,
      message: "Sikeres bejelentkezés",
      data: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
};
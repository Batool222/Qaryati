import "dotenv/config";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../../prisma/db";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters");
}

export const authService = {
  // Register a new user
  async register(email: string, password: string, name: string) {
    const normalizedEmail = email.trim().toLowerCase();

    const existing = await db.orm.public.User
      .where({ email: normalizedEmail })
      .first();

    if (existing) {
      throw new Error("EMAIL_ALREADY_EXISTS");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await db.orm.public.User.create({
      email: normalizedEmail,
      name: name.trim(),
      passwordHash,
      role: "VIEWER"
    });

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    };
  },

  // Login
  async login(email: string, password: string) {
    const normalizedEmail = email.trim().toLowerCase();

    const user = await db.orm.public.User
      .where({ email: normalizedEmail })
      .first();

    if (!user) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const isValid = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!isValid) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const token = jwt.sign(
      {
        role: user.role
      },
      JWT_SECRET,
      {
        subject: String(user.id),
        expiresIn: "1h",
        algorithm: "HS256"
      }
    );

    return {
      token,
      tokenType: "Bearer",
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    };
  }
};

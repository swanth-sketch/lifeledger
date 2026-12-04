import db from "../db/database.js";
import { hashPassword, comparePassword } from "../utils/password.js";
import { generateToken } from "../utils/jwt.js";

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Basic input validation
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required.",
      });
    }

    // Normalize email before checking the database
    const normalizedEmail = email.trim().toLowerCase();

    // Check whether the email is already registered
    const existingUser = await db.orm.public.User
      .whereUnique({ email: normalizedEmail })
      .first();

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    // Hash the password before storing it
    const hashedPassword = await hashPassword(password);

    // Create the user
    const user = await db.orm.public.User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    // Never send the password back to the client
    return res.status(201).json({
      message: "Account created successfully.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Registration failed:", error);

    return res.status(500).json({
      message: "Unable to create account.",
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Basic input validation
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Find the user by email
    const user = await db.orm.public.User
      .whereUnique({ email: normalizedEmail })
      .first();

    // Do not reveal whether the email exists
    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // Compare the supplied password with the stored password hash
    const passwordMatches = await comparePassword(
      password,
      user.password,
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }
    // Generate an authentication token
    const token = generateToken({
    userId: user.id,
        });
    // Login successful
  return res.status(200).json({
  message: "Login successful.",
  token,
  user: {
    id: user.id,
    name: user.name,
    email: user.email,
  },
});
  } catch (error) {
    console.error("Login failed:", error);

    return res.status(500).json({
      message: "Unable to process login.",
    });
  }
};
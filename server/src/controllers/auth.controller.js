import db from "../db/database.js";
import {
  hashPassword,
  comparePassword,
  isStrongPassword,
} from "../utils/password.js";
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

export const getUserProfile = async (req, res) => {
  try {
    // Find the authenticated user's profile
    const user = await db.orm.public.User.where({
      id: req.userId,
    }).first();

    // Return 404 if the user does not exist
    if (!user) {
      return res.status(404).json({
        message: "User profile not found.",
      });
    }

    // Return profile details without exposing the password hash
    return res.status(200).json({
      message: "Profile retrieved successfully.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    console.error("Fetching user profile failed:", error);

    return res.status(500).json({
      message: "Unable to retrieve user profile.",
    });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const { name, email } = req.body;

    // Validate required fields
    if (!name || !email) {
      return res.status(400).json({
        message: "Name and email are required.",
      });
    }

    // Validate name
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Name must be a valid text value.",
      });
    }

    // Validate email
    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return res.status(400).json({
        message: "Please provide a valid email address.",
      });
    }

    // Normalize email before checking the database
    const normalizedEmail = email.trim().toLowerCase();

    // Check whether another user already uses this email
    const existingUser = await db.orm.public.User.whereUnique({
      email: normalizedEmail,
    }).first();

    if (existingUser && existingUser.id !== req.userId) {
      return res.status(409).json({
        message: "This email is already registered.",
      });
    }

    // Update only the authenticated user's profile
    const updatedUser = await db.orm.public.User.where({
      id: req.userId,
    }).update({
      name: name.trim(),
      email: normalizedEmail,
    });

    // Return 404 if the authenticated user no longer exists
    if (!updatedUser) {
      return res.status(404).json({
        message: "User profile not found.",
      });
    }

    // Return updated profile without exposing the password hash
    return res.status(200).json({
      message: "Profile updated successfully.",
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt,
      },
    });
  } catch (error) {
    console.error("Updating user profile failed:", error);

    return res.status(500).json({
      message: "Unable to update user profile.",
    });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Validate required fields
    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      !currentPassword ||
      !newPassword
    ) {
      return res.status(400).json({
        message: "Current password and new password are required.",
      });
    }

    // Validate new password strength
    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({
        message:
          "New password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character.",
      });
    }

    // Find the authenticated user's account
    const user = await db.orm.public.User.where({
      id: req.userId,
    }).first();

    if (!user) {
      return res.status(404).json({
        message: "User account not found.",
      });
    }

    // Verify the current password
    const passwordMatches = await comparePassword(
      currentPassword,
      user.password,
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Current password is incorrect.",
      });
    }

    // Prevent setting the same password again
    if (currentPassword === newPassword) {
      return res.status(400).json({
        message: "New password must be different from the current password.",
      });
    }

    // Hash the new password before updating the database
    const hashedPassword = await hashPassword(newPassword);

    // Update only the authenticated user's password
    await db.orm.public.User.where({
      id: req.userId,
    }).update({
      password: hashedPassword,
    });

    return res.status(200).json({
      message: "Password changed successfully.",
    });
  } catch (error) {
    console.error("Changing password failed:", error);

    return res.status(500).json({
      message: "Unable to change password.",
    });
  }
};

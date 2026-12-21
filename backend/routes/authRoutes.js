
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const router = express.Router();

// ==========================================
// REGISTER API
// ==========================================

router.post("/register", async (req, res) => {
  try {
    const {
      fullName,
      email,
      password,
      confirmPassword,
      agree,
    } = req.body;

    // Required fields validation
    if (!fullName || !email || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Block admin registration
    if (normalizedEmail === "admin@gmail.com") {
      return res.status(403).json({
        success: false,
        message: "Admin account cannot be registered here.",
      });
    }

    // Password validation
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters.",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    // Terms validation
    if (!agree) {
      return res.status(400).json({
        success: false,
        message: "Please accept the terms and conditions.",
      });
    }

    // Check existing user
    const [existingUser] = await db.execute(
      "SELECT id FROM users WHERE email = ?",
      [normalizedEmail]
    );

    if (existingUser.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered.",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Save user
    const [result] = await db.execute(
      "INSERT INTO users (full_name, email, password) VALUES (?, ?, ?)",
      [fullName.trim(), normalizedEmail, hashedPassword]
    );

    return res.status(201).json({
      success: true,
      message: "Registration successful!",
      user: {
        id: result.insertId,
        fullName: fullName.trim(),
        email: normalizedEmail,
        role: "user",
      },
    });

  } catch (error) {
    console.error("Registration Error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again.",
    });
  }
});


// ==========================================
// LOGIN API
// ==========================================

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Required fields validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter email and password.",
      });
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Check JWT configuration
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is missing in .env");

      return res.status(500).json({
        success: false,
        message: "Server authentication configuration error.",
      });
    }

    // ======================================
    // ADMIN LOGIN
    // ======================================

    if (normalizedEmail === "admin@gmail.com") {
      if (!process.env.ADMIN_PASSWORD) {
        console.error("ADMIN_PASSWORD is missing in .env");

        return res.status(500).json({
          success: false,
          message: "Admin authentication is not configured.",
        });
      }

      if (password !== process.env.ADMIN_PASSWORD) {
        return res.status(401).json({
          success: false,
          message: "Invalid admin email or password.",
        });
      }

      const token = jwt.sign(
        {
          email: normalizedEmail,
          role: "admin",
        },
        process.env.JWT_SECRET,
        {
          expiresIn: "1d",
        }
      );

      return res.status(200).json({
        success: true,
        message: "Admin login successful!",
        token,
        user: {
          fullName: "Admin",
          email: normalizedEmail,
          role: "admin",
        },
      });
    }

    // ======================================
    // NORMAL USER LOGIN
    // ======================================

    const [users] = await db.execute(
      "SELECT id, full_name, email, password, role FROM users WHERE email = ?",
      [normalizedEmail]
    );

    // User not found
    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const user = users[0];

    // Verify password using bcrypt
    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
    });
  }
});


// ==========================================
// GET LOGGED-IN USER PROFILE
// ==========================================

router.get("/me", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required.",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "user" || !decoded.id) {
      return res.status(403).json({
        success: false,
        message: "User access only.",
      });
    }

    const [users] = await db.execute(
      "SELECT id, full_name, email, role, created_at FROM users WHERE id = ?",
      [decoded.id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    const user = users[0];

    return res.status(200).json({
      success: true,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        createdAt: user.created_at,
      },
    });

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session. Please login again.",
    });
  }
});

module.exports = router;
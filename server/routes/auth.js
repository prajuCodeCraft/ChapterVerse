
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db");
const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();

// REGISTER API
router.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        if (!email.includes("@")) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email address."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (!cleanName) {
            return res.status(400).json({
                success: false,
                message: "Name cannot be empty."
            });
        }

        db.query(
            "SELECT id FROM users WHERE email = ?",
            [cleanEmail],
            async (err, results) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: "Database error."
                    });
                }

                if (results.length > 0) {
                    return res.status(409).json({
                        success: false,
                        message: "Email already registered."
                    });
                }

                try {
                    const hashedPassword = await bcrypt.hash(password, 10);

                    db.query(
                        "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
                        [cleanName, cleanEmail, hashedPassword],
                        (err, result) => {
                            if (err) {
                                return res.status(500).json({
                                    success: false,
                                    message: "Registration failed."
                                });
                            }

                            const token = jwt.sign(
                                { id: result.insertId, email: cleanEmail },
                                process.env.JWT_SECRET,
                                { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
                            );

                            res.status(201).json({
                                success: true,
                                message: "Welcome to ChapterVerse!",
                                token,
                                user: {
                                    id: result.insertId,
                                    name: cleanName,
                                    email: cleanEmail
                                }
                            });
                        }
                    );
                } catch (error) {
                    return res.status(500).json({
                        success: false,
                        message: "Password processing failed."
                    });
                }
            }
        );
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Something went wrong."
        });
    }
});


// LOGIN API
router.post("/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required."
        });
    }

    const cleanEmail = email.trim().toLowerCase();

    db.query(
        "SELECT * FROM users WHERE email = ?",
        [cleanEmail],
        async (err, results) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Database error."
                });
            }

            if (results.length === 0) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password."
                });
            }

            const user = results[0];

            try {
                const isMatch = await bcrypt.compare(
                    password,
                    user.password
                );

                if (!isMatch) {
                    return res.status(401).json({
                        success: false,
                        message: "Invalid email or password."
                    });
                }

                const token = jwt.sign(
                    { id: user.id, email: user.email },
                    process.env.JWT_SECRET,
                    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
                );

                res.json({
                    success: true,
                    message: "Login successful!",
                    token,
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email
                    }
                });
            } catch (error) {
                res.status(500).json({
                    success: false,
                    message: "Login failed."
                });
            }
        }
    );
});


// PROTECTED PROFILE API
router.get("/me", verifyToken, (req, res) => {
    db.query(
        "SELECT id, name, email, created_at FROM users WHERE id = ?",
        [req.user.id],
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Database error."
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "User not found."
                });
            }

            res.json({
                success: true,
                user: results[0]
            });
        }
    );
});

module.exports = router;

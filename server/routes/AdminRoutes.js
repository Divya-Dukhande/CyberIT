const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");

// 🔒 HARD-CODED ADMIN (ONLY ONE)
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";

// Admin login
router.post("/login", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "All fields required" });
    }

    if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
        return res.status(401).json({ message: "Invalid admin credentials" });
    }

    // Generate token
    const token = jwt.sign(
        { role: "admin" },
        "SECRET_KEY",
        { expiresIn: "1h" }
    );

    res.json({ token });
});

module.exports = router;

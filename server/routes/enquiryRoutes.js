const express = require("express");
const router = express.Router();
const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const sendEmail = require("../utils/sendEmail");

/* CLIENT: Submit enquiry */
router.post("/", async (req, res) => {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
        return res.status(400).json({ message: "All fields are required" });
    }

    const sql =
        "INSERT INTO enquiries (name, email, message) VALUES (?, ?, ?)";

    db.query(sql, [name, email, message], async (err) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Database error" });
        }

        /* SEND EMAIL TO ADMIN */
        try {
            await sendEmail({ name, email, message });
        } catch (e) {
            console.error("Email failed:", e);
        }

        res.status(201).json({ message: "Enquiry saved & email sent" });
    });
});

/* ADMIN: Fetch enquiries */
router.get("/admin", authMiddleware, (req, res) => {
    db.query(
        "SELECT * FROM enquiries ORDER BY created_at DESC",
        (err, results) => {
            if (err) return res.status(500).json({ message: "Database error" });
            res.json(results);
        }
    );
});

module.exports = router;

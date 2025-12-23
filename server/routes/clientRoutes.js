const express = require("express");
const router = express.Router();
const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const multer = require("multer");
const path = require("path");
const fs = require("fs");


// PUBLIC: Get clients (for website)
router.get("/public", (req, res) => {
    const sql = "SELECT company_name, logo FROM clients ORDER BY id DESC";

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ message: "Database error" });
        }
        res.json(results);
    });
});

/* ================= MULTER CONFIG ================= */
const uploadDir = path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

/* ================= ADD CLIENT ================= */
router.post(
    "/",
    authMiddleware,
    upload.single("logo"),
    (req, res) => {
        const { company_name, email, phone } = req.body;
        const logo = req.file ? req.file.filename : null;

        if (!company_name) {
            return res.status(400).json({ message: "Company name required" });
        }

        const sql =
            "INSERT INTO clients (company_name, email, phone, logo) VALUES (?, ?, ?, ?)";

        db.query(sql, [company_name, email, phone, logo], (err) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ message: "Database error" });
            }

            res.status(201).json({ message: "Client added successfully" });
        });
    }
);

// ADMIN: Get all clients
router.get("/", authMiddleware, (req, res) => {
    const sql = "SELECT * FROM clients ORDER BY id DESC";

    db.query(sql, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Database error" });
        }
        res.json(results);
    });
});

// ADMIN: Update client
router.put("/:id", authMiddleware, (req, res) => {
    const { company_name, email, phone } = req.body;
    const { id } = req.params;

    const sql =
        "UPDATE clients SET company_name=?, email=?, phone=? WHERE id=?";

    db.query(sql, [company_name, email, phone, id], (err) => {
        if (err) return res.status(500).json({ message: "Database error" });
        res.json({ message: "Client updated successfully" });
    });
});

// ADMIN: Delete client
router.delete("/:id", authMiddleware, (req, res) => {
    const sql = "DELETE FROM clients WHERE id=?";

    db.query(sql, [req.params.id], (err) => {
        if (err) return res.status(500).json({ message: "Database error" });
        res.json({ message: "Client deleted successfully" });
    });
});

module.exports = router;

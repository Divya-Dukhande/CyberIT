const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const db = require("../config/db");
const sendJobEmail = require("../utils/sendJobEmail");

/* ---------- MULTER CONFIG ---------- */
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    },
});

const upload = multer({ storage });

/* =========================================================
   APPLY FOR JOB (USER)
========================================================= */
router.post(
    "/apply",
    upload.fields([
        { name: "photo", maxCount: 1 },
        { name: "resume", maxCount: 1 },
    ]),
    async (req, res) => {
        try {
            const { name, email, phone, position, message } = req.body;

            if (!req.files?.photo || !req.files?.resume) {
                return res.status(400).json({ message: "Files missing" });
            }

            const photo = req.files.photo[0].filename;
            const resume = req.files.resume[0].filename;

            const sql = `
        INSERT INTO job_applications
        (name, email, phone, position, message, photo, resume, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')
      `;

            db.query(
                sql,
                [name, email, phone, position, message, photo, resume],
                async (err) => {
                    if (err) {
                        console.error("DB ERROR:", err);
                        return res.status(500).json({ message: "Database error" });
                    }

                    // -------- EMAIL TO ADMIN (OPTIONAL) --------
                    try {
                        await sendJobEmail(
                            process.env.EMAIL_USER,
                            "New Job Application Received – Cyber IT",
                            `
New job application received.

Name: ${name}
Email: ${email}
Phone: ${phone}
Position: ${position}

Message:
${message}
`
                        );
                    } catch (emailErr) {
                        console.error("Admin email failed:", emailErr.message);
                    }

                    res.status(201).json({
                        message: "Application submitted successfully",
                    });
                }
            );
        } catch (error) {
            console.error("SERVER ERROR:", error);
            res.status(500).json({ message: "Server error" });
        }
    }
);

/* =========================================================
   ADMIN: GET ALL JOB APPLICATIONS
========================================================= */
router.get("/", (req, res) => {
    const sql = "SELECT * FROM job_applications ORDER BY created_at DESC";

    db.query(sql, (err, results) => {
        if (err) {
            console.error("DB ERROR:", err);
            return res.status(500).json({ message: "Database error" });
        }
        res.json(results);
    });
});

/* =========================================================
   ADMIN: ACCEPT / REJECT APPLICATION
========================================================= */
router.put("/:id/status", (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!["accepted", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
    }

    // 1️⃣ Update status
    db.query(
        "UPDATE job_applications SET status=? WHERE id=?",
        [status, id],
        (err) => {
            if (err) {
                console.error("DB ERROR:", err);
                return res.status(500).json({ message: "Database error" });
            }

            // 2️⃣ Get user email
            db.query(
                "SELECT name, email, position FROM job_applications WHERE id=?",
                [id],
                async (err, result) => {
                    if (!err && result.length > 0) {
                        const user = result[0];

                        // 3️⃣ SEND EMAIL TO USER (IMPORTANT PART)
                        try {
                            await sendJobEmail(
                                user.email, // ✅ USER EMAIL (FIXED)
                                "Job Application Update – Cyber IT",
                                `Hello ${user.name},

Your job application for "${user.position}" has been reviewed.

Status: ${status.toUpperCase()}

Thank you for applying to Cyber IT Solutions.

Regards,
Cyber IT Team`
                            );

                            console.log("✅ User email sent");
                        } catch (emailErr) {
                            console.error("❌ User email failed:", emailErr.message);
                        }
                    }
                }
            );

            res.json({ message: "Status updated successfully" });
        }
    );
});

module.exports = router;

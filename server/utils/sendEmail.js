


const nodemailer = require("nodemailer");

const sendEmail = async (enquiry) => {
    try {
        if (!enquiry || !enquiry.email) {
            console.log("❌ Invalid enquiry data", enquiry);
            return;
        }

        const transporter = nodemailer.createTransport({
            host: "smtp.gmail.com",
            port: 587,
            secure: false, // MUST be false
            auth: {
                user: "mca25.dukhande.divya@gnims.com",
                pass: "tctzbkgwvtzgsvhp",
            },
            tls: {
                rejectUnauthorized: false, // 🔥 FIXES ESOCKET
            },
        });

        const info = await transporter.sendMail({
            from: `"Cyber IT" <mca25.dukhande.divya@gnims.com>`,
            to: "YOUR_ADMIN_EMAIL@gmail.com",
            replyTo: enquiry.email,
            subject: "New Client Enquiry",
            html: `
        <p><b>Name:</b> ${enquiry.name}</p>
        <p><b>Email:</b> ${enquiry.email}</p>
        <p><b>Message:</b> ${enquiry.message}</p>
      `,
        });

        console.log("✅ Email sent:", info.messageId);

    } catch (err) {
        console.error("❌ Email error:", err);
    }
};

module.exports = sendEmail;





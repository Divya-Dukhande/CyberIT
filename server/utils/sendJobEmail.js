// const nodemailer = require("nodemailer");

// // Create transporter ONCE
// const transporter = nodemailer.createTransport({
//     service: "gmail",
//     auth: {
//         user: process.env.EMAIL_USER,
//         pass: process.env.EMAIL_PASS, // Gmail App Password
//     },
//     tls: {
//         rejectUnauthorized: false, // ✅ FIX self-signed certificate error
//     },
// });

// const sendJobEmail = async (to, subject, text) => {
//     try {
//         // Verify SMTP connection
//         await transporter.verify();
//         console.log("✅ SMTP verified");

//         const info = await transporter.sendMail({
//             from: `"Cyber IT Solutions" <${process.env.EMAIL_USER}>`,
//             to,
//             subject,
//             text,
//         });

//         console.log("✅ Email sent:", info.response);
//     } catch (error) {
//         console.error("❌ Email failed:", error.message);
//         throw error;
//     }
// };

// module.exports = sendJobEmail;


const nodemailer = require("nodemailer");

const sendJobEmail = async (to, subject, text) => {
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
        tls: {
            rejectUnauthorized: false, // ✅ FIX self-signed certificate error
        },
    });

    await transporter.sendMail({
        from: `"Cyber IT Solutions" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        text,
    });
};

module.exports = sendJobEmail;


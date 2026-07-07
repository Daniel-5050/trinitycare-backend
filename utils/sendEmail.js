const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ======================================================
// OPTIONAL VERIFY CONNECTION
// Helps debug Gmail config issues
// ======================================================
transporter.verify((error, success) => {
  if (error) {
    console.error(
      "EMAIL CONFIG ERROR:",
      error
    );
  } else {
    console.log(
      "✅ Email server is ready"
    );
  }
});

const sendEmail = async (
  to,
  subject,
  html
) => {
  try {
    await transporter.sendMail({
      from: `"TrinityCare" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });

    console.log(
      `📧 Email sent successfully to ${to}`
    );

  } catch (error) {
    console.error(
      "SEND EMAIL ERROR:",
      error
    );

    throw error;
  }
};

module.exports = sendEmail;
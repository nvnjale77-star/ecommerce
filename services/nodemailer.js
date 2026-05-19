import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.APP_EMAIL,
    pass: process.env.APP_PASSWORD
      ? process.env.APP_PASSWORD.replace(/\s+/g, "")
      : undefined,
  },
});

transporter
  .verify()
  .then(() => console.log("Email transporter ready"))
  .catch((err) => console.error("Email transporter error:", err.message));

export default transporter;

// Note: If using Gmail, create an App Password (16 chars, no spaces)
// and set it as APP_PASSWORD in your .env. Restart the server after changes.

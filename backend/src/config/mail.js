const nodemailer = require("nodemailer");

function getTransport() {
  // If no creds, we "mock" by logging emails
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return null;

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
}

async function sendEmail({ to, subject, html }) {
  const from = process.env.EMAIL_FROM || "no-reply@app.com";
  const transport = getTransport();

  if (!transport) {
    console.log("📩 [MOCK EMAIL]");
    console.log({ from, to, subject });
    console.log(html);
    return;
  }

  await transport.sendMail({ from, to, subject, html });
}

module.exports = { sendEmail };

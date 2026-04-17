const nodemailer = require("nodemailer");

const isConfigured = () =>
  !!(
    process.env.EMAIL_USER &&
    process.env.EMAIL_PASS &&
    !process.env.EMAIL_USER.includes("your_gmail")
  );

const sendEmail = async ({ to, subject, html }) => {
  if (!isConfigured()) {
    console.log(`📧 [EMAIL SKIPPED] To: ${to} | Subject: ${subject}`);
    return;
  }
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
    await transporter.sendMail({
      from: `"UniVote 🗳️" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`📧 Email sent to ${to}`);
  } catch (err) {
    console.error("📧 Email error:", err.message);
  }
};

const sendOTPEmail = (email, otp) =>
  sendEmail({
    to: email,
    subject: "Your UniVote OTP Code",
    html: `
      <div style="font-family:sans-serif;max-width:420px;margin:auto;padding:32px;background:#f8faff;border-radius:16px;border:1px solid #dde5ff">
        <h2 style="color:#2563eb;margin-bottom:8px">🗳️ UniVote</h2>
        <p style="color:#374151">Your One-Time Password:</p>
        <div style="font-size:40px;font-weight:900;letter-spacing:10px;color:#1e3a8a;background:#eff6ff;padding:20px;border-radius:10px;text-align:center;margin:16px 0">${otp}</div>
        <p style="color:#6b7280;font-size:13px">Valid for 10 minutes. Do not share this code with anyone.</p>
      </div>
    `,
  });

const sendApprovalEmail = (email, name, status) =>
  sendEmail({
    to: email,
    subject:
      status === "approved"
        ? "✅ Registration Approved — UniVote"
        : "❌ Registration Update — UniVote",
    html: `
      <div style="font-family:sans-serif;max-width:420px;margin:auto;padding:32px;background:#f8faff;border-radius:16px;border:1px solid #dde5ff">
        <h2 style="color:#2563eb">🗳️ UniVote</h2>
        <p>Hi <strong>${name}</strong>,</p>
        ${
          status === "approved"
            ? `<p style="color:#059669">Your registration has been <strong>approved</strong>! You can now log in and cast your vote.</p>`
            : `<p style="color:#dc2626">Your registration was <strong>not approved</strong>. Please contact the election committee.</p>`
        }
      </div>
    `,
  });

module.exports = { sendOTPEmail, sendApprovalEmail };

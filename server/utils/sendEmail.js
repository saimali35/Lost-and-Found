import nodemailer from "nodemailer";
import User from "../models/User.js";

let transporter;

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });
  }
  return transporter;
};

// never throws, so a failed email cannot break a request
const sendEmail = async ({ to, subject, text }) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn(`Email not configured, skipped: ${subject}`);
    return;
  }
  try {
    await getTransporter().sendMail({
      from: `"Lost & Found" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text, // plain text on purpose: user-written titles are not rendered as HTML
    });
  } catch (error) {
    console.error("Email failed:", error.message);
  }
};

// look up a user by id and email them
export const notifyUser = async (userId, subject, text) => {
  const user = await User.findById(userId).select("email");
  if (user) await sendEmail({ to: user.email, subject, text });
};

export default sendEmail;
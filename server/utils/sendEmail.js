import User from "../models/User.js";

// Render's free plan blocks SMTP ports, so email goes out through Brevo's HTTPS API.
const sendEmail = async ({ to, subject, text }) => {
  const { BREVO_API_KEY, EMAIL_FROM } = process.env;

  if (!BREVO_API_KEY || !EMAIL_FROM) {
    console.warn(`Email not configured (BREVO_API_KEY / EMAIL_FROM missing), skipped: ${subject}`);
    return;
  }

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": BREVO_API_KEY,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        sender: { name: "Lost & Found", email: EMAIL_FROM },
        to: [{ email: to }],
        subject,
        textContent: text,
      }),
    });

    if (!response.ok) {
      console.error(`Email to ${to} failed: ${response.status} ${await response.text()}`);
      return;
    }
    console.log(`Email sent to ${to}: ${subject}`);
  } catch (error) {
    console.error(`Email to ${to} failed: ${error.message}`);
  }
};

export const notifyUser = async (userId, subject, text) => {
  const user = await User.findById(userId).select("email");
  if (user) await sendEmail({ to: user.email, subject, text });
};

export default sendEmail;
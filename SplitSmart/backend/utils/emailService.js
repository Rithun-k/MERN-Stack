
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_APP_PASSWORD,
  },
});

exports.sendOtpEmail = async (email, otp, purpose) => {
  const isSignup = purpose === "signup";

  const subject = isSignup
    ? "Verify Your SplitSmart Account"
    : "SplitSmart Password Reset";

  const heading = isSignup
    ? "Verify Your Email Address"
    : "Reset Your Password";

  try {
    const info = await transporter.sendMail({
      from: `"SplitSmart" <${process.env.SMTP_USER}>`,
      to: email,
      subject,
      text: `Your SplitSmart verification code is ${otp}. It expires in 5 minutes. Do not share this code with anyone.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 25px; border: 1px solid #ddd; border-radius: 10px;">
          <h2 style="color: #2563eb;">SplitSmart</h2>
          <h3>${heading}</h3>
          <p>Your verification code is:</p>
          <h1 style="letter-spacing: 8px; color: #2563eb;">${otp}</h1>
          <p>This code expires in <b>5 minutes</b>.</p>
          <p>Please do not share this code with anyone.</p>
          <hr />
          <p style="color: #777;">SplitSmart Team</p>
        </div>
      `,
    });

    console.log("OTP_EMAIL_SENT:", {
      messageId: info.messageId,
      purpose,
    });

    return info;
  } catch (error) {
    console.error("SMTP_SEND_ERROR:", {
      code: error.code,
      command: error.command,
      responseCode: error.responseCode,
      response: error.response,
      message: error.message,
    });

    throw error;
  }
};


exports.sendOtpEmail = async (email, otp, purpose) => {
  const apiKey = process.env.BREVO_API_KEY;

  if (!apiKey) {
    throw new Error("BREVO_API_KEY is missing");
  }

  const senderEmail = process.env.BREVO_SENDER_EMAIL;

  if (!senderEmail) {
    throw new Error("BREVO_SENDER_EMAIL is missing");
  }

  const isSignup = purpose === "signup";

  const subject = isSignup
    ? "Verify Your SplitSmart Account"
    : "SplitSmart Password Reset";

  const heading = isSignup
    ? "Verify Your Email Address"
    : "Reset Your Password";

  const response = await fetch(
    "https://api.brevo.com/v3/smtp/email",
    {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: "SplitSmart",
          email: senderEmail,
        },
        to: [{ email }],
        subject,
        textContent: `Your SplitSmart verification code is ${otp}. It expires in 5 minutes. Do not share this code with anyone.`,
        htmlContent: `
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
      }),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    console.error("BREVO_API_ERROR:", {
      status: response.status,
      message: result.message,
      code: result.code,
    });

    throw new Error(result.message || "Brevo email failed");
  }

  console.log("OTP_EMAIL_SENT:", {
    messageId: result.messageId,
    purpose,
  });

  return result;
};

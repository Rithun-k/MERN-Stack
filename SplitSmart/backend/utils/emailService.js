
exports.sendOtpEmail = async (email, otp, purpose) => {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is missing");
  }

  const isSignup = purpose === "signup";

  const subject = isSignup
    ? "Verify Your SplitSmart Account"
    : "SplitSmart Password Reset";

  const heading = isSignup
    ? "Verify Your Email Address"
    : "Reset Your Password";

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "SplitSmart <onboarding@resend.dev>",
      to: [email],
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
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    console.error("RESEND_API_ERROR:", {
      status: response.status,
      message: result.message,
      name: result.name,
    });

    throw new Error(result.message || "Resend email failed");
  }

  console.log("OTP_EMAIL_SENT:", {
    emailId: result.id,
    purpose,
  });

  return result;
};

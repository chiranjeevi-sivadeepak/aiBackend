import jwt from "jsonwebtoken";

const getFrontendUrl = () => {
  const defaultUrl =
    process.env.NODE_ENV === "production"
      ? "https://ai-frontend-seven-drab.vercel.app"
      : "http://localhost:5173";
  const configuredUrl = process.env.FRONTEND_URL?.split(",")[0].trim();
  return new URL(configuredUrl || defaultUrl).origin;
};

const authCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const googleCallbackController = (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      console.error("Google authentication failed");
      return res.redirect(`${getFrontendUrl()}/login?error=google`);
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("token", token, authCookieOptions);

    res.redirect(`${getFrontendUrl()}/google-success`);
  } catch (error) {
    console.error("Google callback error:", error);
    res.redirect(`${getFrontendUrl()}/login?error=google`);
  }
};

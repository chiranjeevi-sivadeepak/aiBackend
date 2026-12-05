import express from 'express';
import registerController from '../controller/registerController.js';
import loginController from '../controller/loginController.js';
import passport, { isGoogleOAuthConfigured } from "../config/passport.js";
import { googleCallbackController } from "../controller/authController.js";


import verifyToken from '../middleware/verifyToken.js';
const router = express.Router();
const requireGoogleOAuth = (req, res, next) => {
  if (!isGoogleOAuthConfigured) {
    return res.status(503).json({
      message: "Google sign-in is not configured on the server.",
    });
  }
  next();
};

router.get(
  "/google",
  requireGoogleOAuth,
  passport.authenticate("google", {
    scope: ["profile", "email"],
  })
);


router.get(
  "/google/callback",
  requireGoogleOAuth,
  passport.authenticate("google", { session: false }),
  googleCallbackController
);


router.post('/register', registerController);

router.post('/login',loginController);

router.get("/home",verifyToken,(req,res)=>{
    res.json({
        message:"Token verified. Welcome to the Home Page!",
        user: {
            id: req.user.id,
            username: req.user.username,
            email: req.user.email,
        },
    });
});

export default router;
import express from 'express';
import registerController from '../controller/registerController.js';
import loginController from '../controller/loginController.js';
import passport from "passport";
import { googleCallbackController } from "../controller/authController.js";


import verifyToken from '../middleware/verifyToken.js';
const router = express.Router();

router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  })
);


router.get(
  "/google/callback",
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
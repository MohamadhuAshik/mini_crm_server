const express = require("express")
const { signUp, login, getProfile, getAllUsers, googleLogin } = require("../controllers/userController")
const auth = require("../middleware/auth")
const passport = require("passport")

const userRouter = express.Router()

userRouter.post("/signup" , signUp)
userRouter.get("/google",passport.authenticate("google", {
            scope: ["profile", "email"],
            session: false
        })
);

userRouter.get("/google/callback",
    passport.authenticate("google", {
        failureRedirect: `${process.env.FRONTEND_URL}`,
        session: false
    }),
    googleLogin
);
userRouter.post("/login" , login)
userRouter.get("/getprofile" ,auth , getProfile)
userRouter.get("/getAllUsers" ,auth , getAllUsers)

module.exports = userRouter
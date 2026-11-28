const express = require("express")
const { signUp, login, getProfile, getAllUsers } = require("../controllers/userController")
const auth = require("../middleware/auth")

const userRouter = express.Router()

userRouter.post("/signup" , signUp)
userRouter.post("/login" , login)
userRouter.get("/getprofile" ,auth , getProfile)
userRouter.get("/getAllUsers" ,auth , getAllUsers)

module.exports = userRouter
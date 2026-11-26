const express = require("express")
const { signUp } = require("../Controller/userController")

const userRouter = express.Router()

userRouter.post("/signup" , signUp)

module.exports = userRouter
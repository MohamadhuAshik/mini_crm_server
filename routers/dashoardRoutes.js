const express = require("express")
const { getDashboardStats } = require("../controllers/dashboardController")
const auth = require("../middleware/auth")

const dashboardRouter = express.Router()


dashboardRouter.get("/getDashboardData",auth,getDashboardStats)
module.exports = dashboardRouter
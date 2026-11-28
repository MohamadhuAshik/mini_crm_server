const express = require("express")
const auth = require("../middleware/auth")
const { createTask, getAllTasks, getTaskDetails, updateTask } = require("../controllers/tasksController")


const tasksRouter = express.Router()

tasksRouter.post("/createTask",auth,createTask)
tasksRouter.get("/getAllTasks",auth,getAllTasks)
tasksRouter.get("/getTaskDetails/:taskId",auth,getTaskDetails)
tasksRouter.put("/updateTask/:taskId",auth,updateTask)


module.exports = tasksRouter
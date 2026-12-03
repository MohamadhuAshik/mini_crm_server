const express = require("express")
const cors = require("cors")
require("dotenv").config()
const dbRun = require("./config/dbConfig")
const userRouter = require("./routers/userRouter")
const companyRouter = require("./routers/companyRouter")
const leadsRouter = require("./routers/leadsRouter")
const tasksRouter = require("./routers/tasksRouter")
const dashboardRouter = require("./routers/dashoardRoutes")

const passport  = require("./config/passport")

const PORT = process.env.PORT || 4000
const app = express()
app.use(cors())
app.use(passport.initialize());



app.use(express.json())


app.get("/",(req,res)=>{
    res.send("Hello Welcome Server Health is Good")
})
app.use("/api/v1/user",userRouter)
app.use("/api/v1/company",companyRouter)
app.use("/api/v1/lead",leadsRouter)
app.use("/api/v1/task",tasksRouter)
app.use("/api/v1/dashboard",dashboardRouter)

dbRun()

app.listen(PORT , (err)=>{
    if(err){
        console.log("err",err)
    }
    console.log(`server is running on ${PORT}`)
})


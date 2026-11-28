const express = require("express")
const cors = require("cors")
require("dotenv").config()
const dbRun = require("./config/dbConfig")
const userRouter = require("./routers/userRouter")
const companyRouter = require("./routers/companyRouter")
const leadsRouter = require("./routers/leadsRouter")

const PORT = process.env.PORT || 3000
const app = express()
app.use(cors())

app.use(express.json())
app.use("/api/v1/user",userRouter)
app.use("/api/v1/company",companyRouter)
app.use("/api/v1/lead",leadsRouter)

dbRun()

app.listen(PORT , (err)=>{
    if(err){
        console.log("err",err)
    }
    console.log(`server is running on ${PORT}`)
})


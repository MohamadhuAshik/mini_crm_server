const express = require("express")
const cors = require("cors")
require("dotenv").config()
const dbRun = require("./config/dbConfig")

const PORT = process.env.PORT || 3000
const app = express()
app.use(cors())

app.use(express.json())


dbRun()

app.listen(PORT , (err)=>{
    if(err){
        console.log("err",err)
    }
    console.log(`server is running on ${PORT}`)
})


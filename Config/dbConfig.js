const mongoose = require("mongoose")
require("dotenv").config()

const connectionString = process.env.CONNECTIONSTRING || ""

const dbRun = async()=>{
    try{
        await mongoose.connect(connectionString)
        console.log("mongodb Connected")
    }catch(err){
        console.log("Err",err)
    }
}

module.exports = dbRun
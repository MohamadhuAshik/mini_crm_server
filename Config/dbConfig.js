const mongoose = require("mongoose")
require("dotenv").config()

const connectionString = process.env.CONNECTIONSTRING || "mongodb://localhost:27017/mini_crm"

const dbRun = async()=>{
    try{
        await mongoose.connect(connectionString)
        console.log("mongodb Connected")
    }catch(err){
        console.log("Err",err)
        process.exit(1);
    }
}

module.exports = dbRun
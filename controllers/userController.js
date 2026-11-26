const signUp = async(req,res)=>{
    try{

    }catch(err){
     console.log("err",err)
     
     res.status(500).json({response_code:500, message:"internal server error"})
    }
}

const userController = {signUp}

module.exports = userController
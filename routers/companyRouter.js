const express = require("express")
const { createCompany, getCompanyDetails, getAllCompanies, updateCompany, deleteCompany } = require("../controllers/companyController")
const auth = require("../middleware/auth")

const companyRouter = express.Router()

companyRouter.post("/createCompany" ,auth, createCompany)
companyRouter.get("/getCompanyDetails/:companyId" ,auth, getCompanyDetails)
companyRouter.get("/getAllCompany" ,auth, getAllCompanies)
companyRouter.put("/updateCompany/:id" ,auth, updateCompany)
companyRouter.delete("/deleteCompany/:id" ,auth, deleteCompany)


module.exports = companyRouter
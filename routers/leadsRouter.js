const express = require("express")
const auth = require("../middleware/auth")
const { createLead, getAllLeads, getLeadDetails, updateLead, deleteLead } = require("../controllers/leadsController")

const leadsRouter = express.Router()

leadsRouter.post("/createLead" ,auth, createLead)
leadsRouter.get("/getAllLeads" ,auth, getAllLeads)
leadsRouter.get("/getLeadDetails/:leadId" ,auth, getLeadDetails)
leadsRouter.put("/updateLead/:leadId" ,auth, updateLead)
leadsRouter.delete("/deleteLead/:leadId" ,auth, deleteLead)



module.exports = leadsRouter
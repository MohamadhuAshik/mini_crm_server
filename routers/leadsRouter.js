const express = require("express")
const auth = require("../middleware/auth")
const { createLead, getAllLeads, getLeadDetails, updateLead, deleteLead, getLeadAssignedUser } = require("../controllers/leadsController")

const leadsRouter = express.Router()

leadsRouter.post("/createLead" ,auth, createLead)
leadsRouter.get("/getAllLeads" ,auth, getAllLeads)
leadsRouter.get("/getLeadDetails/:leadId" ,auth, getLeadDetails)
leadsRouter.put("/updateLead/:leadId" ,auth, updateLead)
leadsRouter.delete("/deleteLead/:leadId" ,auth, deleteLead)
leadsRouter.get("/getLeadAssignedUser/:leadId" ,auth, getLeadAssignedUser)



module.exports = leadsRouter
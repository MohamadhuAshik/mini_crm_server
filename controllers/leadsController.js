
const companyModel = require("../models/companyModel");
const leadsModel = require("../models/leadsModel");

const createLead = async (req, res) => {
    try {

        const { role } = req.user;


        if (role !== "admin") {
            return res.status(403).json({
                response_code: 403,
                message: "Unauthorized access"
            });
        }

        const { name, email, phone, company, assignedTo ,status} = req.body;


        if (!name || !email || !phone) {
            return res.status(400).json({
                response_code: 400,
                message: "Name, email and phone are required"
            });
        }


        if (company) {
            const existingCompany = await companyModel.findById(company);

            if (!existingCompany) {
                return res.status(404).json({
                    response_code: 404,
                    message: "Company not found"
                });
            }
        }
        const existingLead = await leadsModel.findOne({
            email: email.trim().toLowerCase(),
            isDeleted: false
        });

        if (existingLead) {
            return res.status(409).json({
                response_code: 409,
                message: "Lead with this email already exists"
            });
        }


        const lead = await leadsModel({
            name,
            email: email.trim().toLowerCase(),
            phone,
            status,
            company: company || null,
            assignedTo: assignedTo || null
        });
        await lead.save()


        const createdLead = await leadsModel.findById(lead._id).populate("company", "companyName industry location").populate("assignedTo", "name email");

        return res.status(201).json({
            response_code: 201,
            message: "Lead created successfully",
            data: createdLead
        });

    } catch (err) {
        console.log("Create Lead Error:", err);

        return res.status(500).json({
            response_code: 500,
            message: "Internal Server Error"
        });
    }
};

const getAllLeads = async (req, res) => {
    try {
        const {role,id} = req.user
        const userId = id ;

        const { page, limit, search,status } = req.query;

        const searchFilter = {
            isDeleted: false
        };
        if(role ==="user"){
            searchFilter.assignedTo = userId
        }
        if (status && status !== "All") {
            searchFilter.status = status;
        }
        if (search && search?.trim()) {
            searchFilter.$or = [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { phone: { $regex: search, $options: "i" } },
                { status: { $regex: search, $options: "i" } }
            ];
        }
        let leadData;
        let pagination = null;

        if (page && limit) {
            const currentPage = Number(page)
            const pageLimit = Number(limit)
            const skip = (currentPage - 1) * pageLimit;
            leadData = await leadsModel.find(searchFilter).sort({ createdAt: -1 }).populate("assignedTo", "name email").populate("company", "companyName").skip(skip).limit(pageLimit)
            const totalLeadData = await leadsModel.countDocuments(searchFilter)
            const totalPages = Math.ceil(totalLeadData / limit)
            pagination = {
                currentPage,
                limit: pageLimit,
                totalLeadData,
                totalPages: totalPages,
                hasNextPage: currentPage * pageLimit < totalLeadData,
                hasPreviousPage: currentPage > 1
            }
        } else {
            leadData = await leadsModel.find(searchFilter).sort({ createdAt: -1 }).populate("assignedTo", "name email").populate("company", "companyName")
            pagination = null
        }

        return res.status(200).json({
            response_code: 200,
            message: "Leads fetched successfully",
            data: leadData,
            pagination
        });

    } catch (err) {
        console.log("Get All Leads Error:", err);

        return res.status(500).json({
            response_code: 500,
            message: "Internal Server Error"
        });
    }
}

const getLeadDetails = async (req, res) => {
    try {
        const { leadId } = req.params;


        const lead = await leadsModel.findOne({
            _id: leadId,
            isDeleted: false
        })
            .populate("company", "companyName industry location website")
            .populate("assignedTo", "name email");

        if (!lead) {
            return res.status(404).json({
                response_code: 404,
                message: "Lead not found"
            });
        }

        return res.status(200).json({
            response_code: 200,
            message: "Lead details fetched successfully",
            data: lead
        });

    } catch (err) {
        console.log("Get Lead Details Error:", err);

        return res.status(500).json({
            response_code: 500,
            message: "Internal Server Error"
        });
    }
}


const updateLead = async (req, res) => {
    try {
        const { leadId } = req.params;

        const {
            name,
            email,
            phone,
            status,
            assignedTo,
            company
        } = req.body;

        const updatedLead = await leadsModel.findOneAndUpdate(
            {
                _id: leadId,
                isDeleted: false
            },
            {
                $set: {
                    name,
                    email,
                    phone,
                    status,
                    assignedTo: assignedTo || null,
                    company: company || null
                }
            },
            {
                new: true,
                runValidators: true
            }
        )
            .populate("assignedTo", "name email")
            .populate("company", "companyName industry location");

        if (!updatedLead) {
            return res.status(404).json({
                response_code: 404,
                message: "Lead not found"
            });
        }

        return res.status(200).json({
            response_code: 200,
            message: "Lead updated successfully",
            data: updatedLead
        });

    } catch (error) {
        console.log("Update Lead Error:", error);

        return res.status(500).json({
            response_code: 500,
            message: "Failed to update lead"
        });
    }
};



const deleteLead = async (req, res) => {
    try {
        const { leadId } = req.params;

        const deletedLead = await leadsModel.findOneAndUpdate(
            {
                _id: leadId,
                isDeleted: false
            },
            {
                $set: {
                    isDeleted: true,
                    deletedAt: new Date()
                }
            },
            {
                new: true
            }
        );

        if (!deletedLead) {
            return res.status(404).json({
                response_code: 404,
                message: "Lead not found or already deleted"
            });
        }

        return res.status(200).json({
            response_code: 200,
            message: "Lead deleted successfully",
            data: deletedLead
        });

    } catch (error) {
        console.log("Delete Lead Error:", error);

        return res.status(500).json({
            response_code: 500,
            message: "Failed to delete lead"
        });
    }
};

const getLeadAssignedUser = async (req, res) => {
    try {
        const { leadId } = req.params;

        const lead = await leadsModel
            .findOne({
                _id: leadId,
                isDeleted: false
            })
            .populate("assignedTo", "name email");

        if (!lead) {
            return res.status(404).json({
                response_code: 404,
                message: "Lead not found"
            });
        }

        if (!lead.assignedTo) {
            return res.status(404).json({
                response_code: 404,
                message: "No user assigned to this lead"
            });
        }

        return res.status(200).json({
            response_code: 200,
            message: "Assigned user fetched successfully",
            data: lead.assignedTo
        });

    } catch (error) {
        console.log("Get Lead Assigned User Error:", error);

        return res.status(500).json({
            response_code: 500,
            message: "Failed to fetch assigned user"
        });
    }
};




const leadsController = { createLead, getAllLeads, getLeadDetails, updateLead, deleteLead,getLeadAssignedUser }
module.exports = leadsController

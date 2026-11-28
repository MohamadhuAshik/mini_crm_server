const companyModel = require("../models/companyModel");
const mongoose = require("mongoose")
const createCompany = async (req, res) => {
    try {
        const { role, id } = req.user
        if (role !== "admin") {
            return res.status(403).json({
                response_code: 403,
                message: "Unauthorized access"
            });
        }
        const { companyName, industry, location, website, description } = req.body

        if (!companyName || !industry || !location || !website) {
            return res.status(400).json({
                response_code: 400,
                message: "Please provide all required fields"
            });
        }
        const existingCompany = await companyModel.findOne({ companyName: companyName.trim() });
        if (existingCompany) {
            return res.status(409).json({
                response_code: 409,
                message: "Company already exists"
            });
        }

        const company = await companyModel({
            companyName,
            industry,
            location,
            website,
            description,
            createdBy: id
        });

        await company.save()

        return res.status(200).json({
            response_code: 200,
            message: "Company created successfully",
            data: company
        });

    } catch (err) {
        console.log(err)
        res.status(500).json({ response_code: 500, message: "Internal Server Error" })
    }
}



const getCompanyDetails = async (req, res) => {
    try {
        const { companyId } = req.params;

        console.log("companyId", companyId)
        const companyData = await companyModel.aggregate([
            {
                $match: {
                    _id: new mongoose.Types.ObjectId(companyId)
                }
            },
            {
                $lookup: {
                    from: "leads",
                    let: { companyId: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $eq: ["$company", "$$companyId"]
                                },
                                isDeleted: false
                            }
                        },
                        {
                            $lookup: {
                                from: "users",
                                localField: "assignedTo",
                                foreignField: "_id",
                                as: "assignedTo"
                            }
                        },
                        {
                            $unwind: {
                                path: "$assignedTo",
                                preserveNullAndEmptyArrays: true
                            }
                        },
                        {
                            $project: {
                                name: 1,
                                email: 1,
                                phone: 1,
                                status: 1,
                                assignedTo: {
                                    _id: "$assignedTo._id",
                                    name: "$assignedTo.name",
                                    email: "$assignedTo.email"
                                },
                                company: 1,
                                createdAt: 1
                            }
                        }
                    ],
                    as: "leads"
                }
            },
            {
                $addFields: {
                    totalLeads: { $size: "$leads" }
                }
            }
        ]);
        console.log("company", companyData)
        if (!companyData.length) {
            return res.status(404).json({
                response_code: 404,
                message: "Company not found"
            });
        }

        return res.status(200).json({
            response_code: 200,
            message: "Company details fetched successfully",
            data: companyData[0]
        });

    } catch (err) {
        console.log(err)
        res.status(500).json({ response_code: 500, message: "Internal Server Error" })
    }
}

const getAllCompanies = async (req, res) => {
    try {
        const { page, limit, search } = req.query
        const searchFilter = {
            isDeleted: false
        };

        if (search && search.trim()) {
            searchFilter.$or = [
                { companyName: { $regex: search, $options: "i" } },
                { industry: { $regex: search, $options: "i" } },
                { location: { $regex: search, $options: "i" } }
            ]

        }

        let companyData;
        let pagination = null
        if (page && limit) {
            const currentPage = Number(page);
            const pageLimit = Number(limit);
            const skip = (currentPage - 1) * pageLimit;


            companyData = await companyModel.find(searchFilter).sort({ createdAt: -1 }).skip(skip).limit(pageLimit)

            const totalCompanyData = await companyModel.countDocuments(searchFilter)
            const totalPages = Math.ceil(totalCompanyData / pageLimit)
            pagination = {
                currentPage: currentPage,
                limit: pageLimit,
                totalCompanyData,
                totalPages,
                hasNextPage: currentPage < totalPages,
                hasPreviousPage: currentPage > 1
            }
        } else {
            companyData = await companyModel.find(searchFilter).sort({ createdAt: -1 })
            pagination = null
        }


        res.status(200).json({
            message: "Companies Fetch successFully",
            pagination: pagination,
            company: companyData
        })

    } catch (err) {
        console.log(err)
        res.status(500).json({ response_code: 500, message: "Internal Server Error" })
    }
}



const updateCompany = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            companyName,
            industry,
            location,
            website,
            description
        } = req.body;

        const updatedCompany = await companyModel.findByIdAndUpdate(
            id,
            {
                $set: {
                    companyName,
                    industry,
                    location,
                    website,
                    description
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedCompany) {
            return res.status(404).json({
                response_code: 404,
                message: "Company not found"
            });
        }

        return res.status(200).json({
            response_code: 200,
            message: "Company updated successfully",
            data: updatedCompany
        });

    } catch (error) {
        console.log("Update Company Error:", error);

        return res.status(500).json({
            response_code: 500,
            message: "Failed to update company"
        });
    }
};

const deleteCompany = async (req, res) => {
    try {
        const { id } = req.params;

        const deletedCompany = await companyModel.findOneAndUpdate(
            {
                _id: id,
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

        if (!deletedCompany) {
            return res.status(404).json({
                response_code: 404,
                message: "Company not found or already deleted"
            });
        }

        return res.status(200).json({
            response_code: 200,
            message: "Company deleted successfully",
            data: deletedCompany
        });

    } catch (error) {
        console.log("Delete Company Error:", error);

        return res.status(500).json({
            response_code: 500,
            message: "Failed to delete company"
        });
    }
};

const companyController = { createCompany, getCompanyDetails, getAllCompanies, updateCompany, deleteCompany }

module.exports = companyController
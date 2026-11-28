
const mongoose = require("mongoose");
const leadsModel = require("../models/leadsModel");
const tasksModel = require("../models/tasksModel");

const getDashboardStats = async (req, res) => {
    try {
        const { role, id} = req.user;

        const userId = id;

        if (!["admin", "user"].includes(role)) {
            return res.status(403).json({
                response_code: 403,
                message: "Access denied"
            });
        }

      

        const objectUserId = new mongoose.Types.ObjectId(userId);

        
        const startOfDay = new Date();
        startOfDay.setUTCHours(0, 0, 0, 0);

        const endOfDay = new Date(startOfDay);
        endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);

       
        const leadMatch = {
            isDeleted: false
        };

       
        const taskMatch = {
            isDeleted: false
        };

       
        if (role === "user") {
            leadMatch.assignedTo = objectUserId;
            taskMatch.assignedTo = objectUserId;
        }

       
        const leadStats = await leadsModel.aggregate([
            {
                $match: leadMatch
            },
            {
                $group: {
                    _id: null,
                    totalLeads: {
                        $sum: 1
                    },
                    qualifiedLeads: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Qualified"] },
                                1,
                                0
                            ]
                        }
                    }
                }
            }
        ]);

      
        const taskStats = await tasksModel.aggregate([
            {
                $match: taskMatch
            },
            {
                $facet: {
                    tasksDueToday: [
                        {
                            $match: {
                                dueDate: {
                                    $gte: startOfDay,
                                    $lt: endOfDay
                                }
                            }
                        },
                        {
                            $count: "count"
                        }
                    ],

                    completedTasks: [
                        {
                            $match: {
                                status: "Completed"
                            }
                        },
                        {
                            $count: "count"
                        }
                    ]
                }
            }
        ]);

        const dashboardData = {
            totalLeads: leadStats[0]?.totalLeads || 0,
            qualifiedLeads: leadStats[0]?.qualifiedLeads || 0,
            tasksDueToday: taskStats[0]?.tasksDueToday[0]?.count || 0,
            completedTasks: taskStats[0]?.completedTasks[0]?.count || 0
        };

        return res.status(200).json({
            response_code: 200,
            message: "Dashboard statistics fetched successfully",
            role,
            data: dashboardData
        });

    } catch (error) {
        console.log("Dashboard Stats Error:", error);

        return res.status(500).json({
            response_code: 500,
            message: "Internal Server Error"
        });
    }
};

const dashboardController =  {
    getDashboardStats
};
module.exports = dashboardController

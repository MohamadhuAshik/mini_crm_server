const leadsModel = require("../models/leadsModel");
const tasksModel = require("../models/tasksModel");
const userModel = require("../models/userModel");

const createTask = async (req, res) => {
    try {
       
        const { role,id } = req.user;

        if (role !== "admin") {
            return res.status(403).json({
                response_code: 403,
                message: "Unauthorized access"
            });
        }

       
        const {
            title,
            description,
            lead,
            assignedTo,
            dueDate
        } = req.body;

       
        if (!title || !lead || !assignedTo || !dueDate) {
            return res.status(400).json({
                response_code: 400,
                message: "Title, lead, assigned user and due date are required"
            });
        }

        const existingUser = await userModel.findById(assignedTo);

        if (!existingUser) {
            return res.status(404).json({
                response_code: 404,
                message: "Assigned user not found"
            });
        }

        const existingLead = await leadsModel.findOne({
            _id: lead,
            isDeleted: false
        });

        if (!existingLead) {
            return res.status(404).json({
                response_code: 404,
                message: "Lead not found"
            });
        }
        
        const parsedDueDate = new Date(dueDate);

        if (Number.isNaN(parsedDueDate.getTime())) {
            return res.status(400).json({
                response_code: 400,
                message: "Invalid due date"
            });
        }

      
        const newTask = await tasksModel({
            title: title.trim(),
            description,
            lead,
            assignedTo,
            dueDate: parsedDueDate,
            createdBy: id
        });

        await newTask.save()
       
        const createdTask = await tasksModel
            .findById(newTask._id)
            .populate("lead", "name email phone status")
            .populate("assignedTo", "name email");

        return res.status(201).json({
            response_code: 201,
            message: "Task created successfully",
            data: createdTask
        });

    } catch (error) {
        console.log("Create Task Error:", error);

        return res.status(500).json({
            response_code: 500,
            message: "Failed to create task"
        });
    }
};


const getAllTasks = async (req, res) => {
  try {
    const { role, id } = req.user;

    
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.max(parseInt(req.query.limit) || 10, 1);
    const skip = (page - 1) * limit;

    const search = req.query.search?.trim() || "";

    
    let filter = {
      isDeleted: false,
    };

    
    if (role !== "admin") {
      filter.assignedTo = id;
    }

    
    if (search) {
      const searchRegex = new RegExp(
        search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

    
      const matchingLeads = await leadsModel
        .find({
          isDeleted: false,
          $or: [
            { name: searchRegex },
            { email: searchRegex },
          ],
        })
        .select("_id");

      const leadIds = matchingLeads.map((lead) => lead._id);

     
      const matchingUsers = await userModel
        .find({
          name: searchRegex,
        })
        .select("_id");

      const userIds = matchingUsers.map((user) => user._id);

     
      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { status: searchRegex },
        { lead: { $in: leadIds } },
        { assignedTo: { $in: userIds } },
      ];
    }

    
    const totalTasks = await tasksModel.countDocuments(filter);

   
    const tasks = await tasksModel
      .find(filter)
      .populate("lead", "name email phone status")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

  
    const totalPages = Math.ceil(totalTasks / limit);

   
    return res.status(200).json({
      response_code: 200,
      message: "Tasks fetched successfully",
      data: tasks,
      pagination: {
        currentPage: page,
        limit,
        totalTasks,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.log("Get All Tasks Error:", error);

    return res.status(500).json({
      response_code: 500,
      message: "Failed to fetch tasks",
      error: error.message,
    });
  }
};


const getTaskDetails = async (req, res) => {
  try {
    const { role, id } = req.user;
    const { taskId } = req.params;

    const filter = {
      _id: taskId,
      isDeleted: false,
    };


    if (role !== "admin") {
      filter.assignedTo = id;
    }

    const task = await tasksModel
      .findOne(filter)
      .populate("lead", "name email phone status company")
      .populate("assignedTo", "name email");

  
    if (!task) {
      return res.status(404).json({
        response_code: 404,
        message: "Task not found",
      });
    }

  
    return res.status(200).json({
      response_code: 200,
      message: "Task details fetched successfully",
      data: task,
    });

  } catch (error) {
    console.log("Get Task Details Error:", error);

    return res.status(500).json({
      response_code: 500,
      message: "Failed to fetch task details",
      error: error.message,
    });
  }
};


const updateTask = async (req, res) => {
  try {
    const { role, id } = req.user;
    const { taskId } = req.params;

    const {
      title,
      description,
      lead,
      assignedTo,
      dueDate,
      status,
    } = req.body;

   
    const task = await tasksModel.findOne({
      _id: taskId,
      isDeleted: false,
    });

    if (!task) {
      return res.status(404).json({
        response_code: 404,
        message: "Task not found",
      });
    }

    if (role !== "admin") {
      if (task.assignedTo.toString() !== id.toString()) {
        return res.status(403).json({
          response_code: 403,
          message: "You are not authorized to update this task",
        });
      }

      if ( title !== undefined || description !== undefined || lead !== undefined || assignedTo !== undefined || dueDate !== undefined) {
        return res.status(403).json({
          response_code: 403,
          message: "You can only update the task status",
        });
      }

      if (status === undefined) {
        return res.status(400).json({
          response_code: 400,
          message: "Task status is required",
        });
      }
    }

   
    const allowedStatuses = ["Pending", "In Progress", "Completed"];

    if (status !== undefined && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        response_code: 400,
        message: "Invalid task status",
      });
    }

    
    if (role === "admin") {
      if (title !== undefined) {
        if (!title.trim()) {
          return res.status(400).json({
            response_code: 400,
            message: "Task title cannot be empty",
          });
        }
        task.title = title.trim();
      }

      if (description !== undefined) {
        task.description = description;
      }

      if (lead !== undefined) {
        const existingLead = await leadsModel.findOne({
          _id: lead,
          isDeleted: false,
        });

        if (!existingLead) {
          return res.status(404).json({
            response_code: 404,
            message: "Lead not found",
          });
        }

        task.lead = lead;
      }

      if (assignedTo !== undefined) {
       
        const existingUser = await userModel.findById(assignedTo);

        if (!existingUser) {
          return res.status(404).json({
            response_code: 404,
            message: "Assigned user not found",
          });
        }

        task.assignedTo = assignedTo;
      }

      if (dueDate !== undefined) {
        const parsedDueDate = new Date(dueDate);

        if (Number.isNaN(parsedDueDate.getTime())) {
          return res.status(400).json({
            response_code: 400,
            message: "Invalid due date",
          });
        }

        task.dueDate = parsedDueDate;
      }
    }

    
    if (status !== undefined) {
      task.status = status;
    }

   
    await task.save();

  
    const updatedTask = await tasksModel
      .findById(taskId)
      .populate("lead", "name email phone status")
      .populate("assignedTo", "name email");

    return res.status(200).json({
      response_code: 200,
      message: "Task updated successfully",
      data: updatedTask,
    });

  } catch (error) {
    console.log("Update Task Error:", error);

    return res.status(500).json({
      response_code: 500,
      message: "Failed to update task",
      error: error.message,
    });
  }
};
const taskController = {
    createTask,
    getAllTasks,
    getTaskDetails,
    updateTask
};

module.exports = taskController
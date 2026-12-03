const userModel = require("../models/userModel")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
require("dotenv").config()

const signUp = async (req, res) => {
    try {
        const { name, email, password, phoneNumber,role } = req.body
        if (!name || !email || !password || !phoneNumber || !role) {
            return res.status(400).json({
                response_code: 400,
                message: "Required fields are missing"
            });
        }

        const existingUser = await userModel.findOne({ email: email })

        if (existingUser) {
            return res.status(409).json({
                response_code: 409,
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        const newUser = await userModel({
            name: name,
            email: email,
            password: hashedPassword,
            phoneNumber: phoneNumber,
            role:role
        })

        await newUser.save()

        res.status(200).json({ response_Code: 200, message: "user create successfully" })

    } catch (err) {
        console.log("err", err)

        res.status(500).json({ response_code: 500, message: "internal server error" })
    }
}

const login = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({ response_code: 400, message: "Required Fields are Missing" })
        }

        const userData = await userModel.findOne({ email: email })
        

        if (!userData) {
            return res.status(401).json({ response_code: 401, message: "Invalid email or password" })
        }

        const isPassMatched = await bcrypt.compare(password, userData.password)
        if (!isPassMatched) {
            return res.status(401).json({ response_code: 401, message: "Invalid email or password" })
        }
        const payload = {
            id: userData._id,
            email: email,
            role: userData.role
        }
        const token = await jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1d" })
        res.status(200).json({ response_code: 200, message: "Login Successfully", token: token })
    } catch (err) {
        console.log(err)
        res.status(500).json({ response_code: 500, message: "Internal server Error" })
    }
}

const googleLogin = async (req, res) => {
    try {
        const userData = req.user;

        const payload = {
            id: userData._id,
            email: userData.email,
            role: userData.role
        }
        const token = await jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1d" })

        return res.redirect(
            `${process.env.FRONTEND_URL}/google-success?token=${token}`
            // `http://localhost:5173/google-success?token=${token}`
        );

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Google Login Failed"
        });
    }
};

const getProfile = async (req, res) => {
    try {
        const { id } = req.user

        const userData = await userModel.findOne({ _id: id })
        if (!userData) {
            return res.status(401).json({ response_code: 401, message: "user not found" })
        }
        // console.log("userData",userData)
        res.status(200).json({ response_code: 200, message: "user Fetch SuccessFully", user: userData })
    } catch (err) {
        console.log(err)
        res.status(500).json({ response_code: 500, message: "Internal Server Error" })
    }
}

const getAllUsers = async (req, res) => {
    try {
        const { page, limit, search = "" } = req.query;

       
        const filter = {role :"user"};

        
        if (search.trim()) {
            filter.$or = [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { phoneNumber: { $regex: search, $options: "i" } },
                { role: { $regex: search, $options: "i" } }
            ];
        }

        let userQuery = userModel.find(filter)
            .select("-password")
            .sort({ createdAt: -1 });

        let userData;
        let pagination = null;

        if (page && limit) {
            const currentPage =  Number(page);
            const pageLimit = Number(limit);

            const skip = (currentPage - 1) * pageLimit;

            const [users, totalUsers] = await Promise.all([
                userQuery.skip(skip).limit(pageLimit),
                userModel.countDocuments(filter)
            ]);

            userData = users;

            pagination = {
                page: currentPage,
                limit: pageLimit,
                totalUsers,
                totalPages: Math.ceil(totalUsers / pageLimit),
                hasNextPage: currentPage * pageLimit < totalUsers,
                hasPreviousPage: currentPage > 1
            };

        } else {
            userData = await userQuery;
        }

        return res.status(200).json({
            response_code: 200,
            message: "Users fetched successfully",
            users: userData,
            totalUsers: pagination?.totalUsers ?? userData.length,
            pagination
        });

    } catch (err) {
        console.log("Get All Users Error:", err);

        return res.status(500).json({
            response_code: 500,
            message: "Internal Server Error"
        });
    }
}

const userController = { signUp, login, getProfile, getAllUsers,googleLogin }

module.exports = userController

const jwt = require("jsonwebtoken");
require("dotenv").config()

const auth = async (req, res, next) => {
    try {

        const authToken = req.headers.authorization;
        console.log("auth" , authToken)
        if (!authToken) {
            return res.status(401).json({
                response_code: 401,
                message: "Authorization token is required"
            });
        }
        const token = authToken.split(" ")[1];
        console.log("token" , token)
        if (!token || !authToken.startsWith("Bearer ")) {
            return res.status(401).json({
                response_code: 401,
                message: "Invalid authorization format"
            });
        }
        console.log("process.env.JWT_SECRET",process.env.JWT_SECRET)
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );
        req.user = decoded;
        next();

    } catch (err) {
        console.log("Authentication Error:", err.message);
        if (err.name === "TokenExpiredError") {
            return res.status(401).json({
                response_code: 401,
                message: "Token expired. Please login again"
            });
        }
        if (err.name === "JsonWebTokenError") {
            return res.status(401).json({
                response_code: 401,
                message: "Invalid token"
            });
        }
        return res.status(500).json({
            response_code: 500,
            message: "Internal Server Error"
        });
    }
};

module.exports = auth;

const jwt = require('jsonwebtoken');

const statusCode = require("./../utils/statusCode");

const checkAuth = async (req, res, next) => {
    try {
        const token = req.body?.token || req.query?.token || req.headers['x-access-token'] || req.headers['authorization'];

        if (!token) {
            res.status(statusCode.BAD_REQUEST).json({
                success: false,
                message: "Token is required"
            })
        }
        else {
            const verifyToken = jwt.verify(token, process.env.JWT_SECRET_KEY);
            req.user = verifyToken;
        }
    }
    catch (err) {
        return res.status(statusCode.BAD_REQUEST).json({
            success: false,
            message: "Invalid token"
        })
    }
    next();
}

module.exports = checkAuth;
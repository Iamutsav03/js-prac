
const jwt = require('jsonwebtoken');
const sendResponse = require('../utils/response');

const authMiddleware = (req, res, next) => {
    try {
        // Get token from headers
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return sendResponse(res, 401, "Token is required");
        }

        const token = authHeader.split(' ')[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {
        return sendResponse(res, 401, "Invalid or expired token");
    }
};

module.exports = authMiddleware;

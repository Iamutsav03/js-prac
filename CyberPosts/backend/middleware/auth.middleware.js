
const jwt = require('jsonwebtoken');
const sendResponse = require('../utils/sendResponse');

const authMiddleware = (req, res, next) => {
    try {
        const auth = req.headers.authorization;

        if (!auth || !auth.startsWith('Bearer ')) {
            return sendResponse(res, "Missing Token", 401);
        }

        const token = auth.split(' ')[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {
        return sendResponse(res, "Invalid or expired token", 401);
    }
};

module.exports = authMiddleware;

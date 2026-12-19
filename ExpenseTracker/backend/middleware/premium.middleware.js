const User = require('../models/users.model');
const sendResponse = require('../utils/sendResponse');
const errorHandler = require('../utils/errorHandler');

const premiumMiddleware = async (req, res, next) => {
    try {
        const user = await User.findByPk(req.user?.id);
        if (!user || !user.isPremium) {
            return sendResponse(res, 403, 'Access denied: Premium membership required');
        }
        next();
    } catch (error) {
        errorHandler(error, res, 'Error verifying premium status');
    }
};

module.exports = premiumMiddleware;

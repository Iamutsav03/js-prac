const sendResponse = require('../utils/sendResponse');
const User = require('../models/user.model');
const Article = require('../models/article.model');
const Comment = require('../models/comment.model');

const Userprofile = async (req, res) => {
    try {
        const userId = req.params.id || req.user.id;

        const user = await User.findByPk(userId, {
            attributes: { exclude: ['password'] }
        });

        if (!user) {
            return sendResponse(res, "User not found", 404);
        }

        return sendResponse(res, "User profile fetched successfully", 200, user);
    } catch (error) {
        console.error("Userprofile Error:", error);
        return sendResponse(res, "Internal server error", 500);
    }
};

const getMyArticles = async (req, res) => {
    try {
        const articles = await Article.findAll({
            where: { authorId: req.user.id },
            order: [['createdAt', 'DESC']]
        });

        return sendResponse(res, "User articles fetched successfully", 200, articles);
    } catch (error) {
        console.error("Get My Articles Error:", error);
        return sendResponse(res, "Internal server error", 500);
    }
};

const getMyComments = async (req, res) => {
    try {
        const comments = await Comment.findAll({
            where: { userId: req.user.id },
            order: [['createdAt', 'DESC']]
        });

        return sendResponse(res, "User comments fetched successfully", 200, comments);
    } catch (error) {
        console.error("Get My Comments Error:", error);
        return sendResponse(res, "Internal server error", 500);
    }
};

module.exports = {
    Userprofile,
    getMyArticles,
    getMyComments
};

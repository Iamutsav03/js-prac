const sendResponse = require('../utils/sendResponse');
const Comment = require('../models/comment.model');
const Article = require('../models/article.model');
const User = require('../models/user.model');

const getArticleComments = async (req, res) => {
    try {
        const articleId = req.params.id;
        const article = await Article.findByPk(articleId);

        if (!article) {
            return sendResponse(res, "Article not found", 404);
        }

        const comments = await Comment.findAll({
            where: { articleId },
            include: [
                {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'name', 'profileImage']
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        return sendResponse(res, "Article comments fetched successfully", 200, comments);
    } catch (error) {
        console.error("Get Article Comments Error:", error);
        return sendResponse(res, "Internal server error", 500);
    }
};

const getNewsComments = async (req, res) => {
    try {
        const newsId = req.params.id;

        const comments = await Comment.findAll({
            where: { newsId },
            include: [
                {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'name', 'profileImage']
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        return sendResponse(res, "News comments fetched successfully", 200, comments);
    } catch (error) {
        console.error("Get News Comments Error:", error);
        return sendResponse(res, "Internal server error", 500);
    }
};

const addComment = async (req, res) => {
    try {
        const { content, articleId, newsId } = req.body || {};

        if (!content || !content.trim()) {
            return sendResponse(res, "Comment content is required", 400);
        }

        if (!articleId && !newsId) {
            return sendResponse(res, "Either articleId or newsId is required", 400);
        }

        if (articleId && newsId) {
            return sendResponse(res, "Provide either articleId or newsId, not both", 400);
        }

        if (articleId) {
            const article = await Article.findByPk(articleId);

            if (!article) {
                return sendResponse(res, "Article not found", 404);
            }
        }

        const comment = await Comment.create({
            content: content.trim(),
            userId: req.user.id,
            articleId: articleId || null,
            newsId: newsId ? String(newsId) : null
        });

        return sendResponse(res, "Comment added successfully", 201, comment);
    } catch (error) {
        console.error("Add Comment Error:", error);
        return sendResponse(res, "Internal server error", 500);
    }
};

const updateComment = async (req, res) => {
    try {
        const comment = await Comment.findByPk(req.params.id);

        if (!comment) {
            return sendResponse(res, "Comment not found", 404);
        }

        if (comment.userId !== req.user.id) {
            return sendResponse(res, "You are not allowed to update this comment", 403);
        }

        const { content } = req.body || {};

        if (!content || !content.trim()) {
            return sendResponse(res, "Comment content is required", 400);
        }

        comment.content = content.trim();
        await comment.save();

        return sendResponse(res, "Comment updated successfully", 200, comment);
    } catch (error) {
        console.error("Update Comment Error:", error);
        return sendResponse(res, "Internal server error", 500);
    }
};

const deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findByPk(req.params.id);

        if (!comment) {
            return sendResponse(res, "Comment not found", 404);
        }

        if (comment.userId !== req.user.id) {
            return sendResponse(res, "You are not allowed to delete this comment", 403);
        }

        await comment.destroy();

        return sendResponse(res, "Comment deleted successfully", 200);
    } catch (error) {
        console.error("Delete Comment Error:", error);
        return sendResponse(res, "Internal server error", 500);
    }
};

module.exports = {
    getArticleComments,
    getNewsComments,
    addComment,
    updateComment,
    deleteComment
};

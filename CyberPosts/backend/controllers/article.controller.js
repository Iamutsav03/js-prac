const sendResponse = require('../utils/sendResponse');
const Article = require('../models/article.model');
const Comment = require('../models/comment.model');
const User = require('../models/user.model');

const getAllArticles = async (req, res) => {
    try {
        const articles = await Article.findAll({
            include: [
                {
                    model: User,
                    as: 'author',
                    attributes: ['id', 'name', 'profileImage']
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        return sendResponse(res, "Articles fetched successfully", 200, articles);
    } catch (error) {
        console.error("Get All Articles Error:", error);
        return sendResponse(res, "Internal server error", 500);
    }
};

const getSingleArticle = async (req, res) => {
    try {
        const article = await Article.findByPk(req.params.id, {
            include: [
                {
                    model: User,
                    as: 'author',
                    attributes: ['id', 'name', 'profileImage']
                }
            ]
        });

        if (!article) {
            return sendResponse(res, "Article not found", 404);
        }

        return sendResponse(res, "Article fetched successfully", 200, article);
    } catch (error) {
        console.error("Get Single Article Error:", error);
        return sendResponse(res, "Internal server error", 500);
    }
};

const createArticle = async (req, res) => {
    try {
        const { title, content, articleImage } = req.body || {};

        if (!title.trim() || !content.trim()) {
            return sendResponse(res, "Title and content are required", 400);
        }

        if (title.trim().length > 50) {
            return sendResponse(res, "Title cannot exceed 50 characters", 400);
        }

        const article = await Article.create({
            title: title.trim(),
            content: content.trim(),
            articleImage: articleImage || null,
            authorId: req.user.id
        });

        return sendResponse(res, "Article created successfully", 201, article);
    } catch (error) {
        console.error("Create Article Error:", error);
        return sendResponse(res, "Internal server error", 500);
    }
};

const updateArticle = async (req, res) => {
    try {
        const article = await Article.findByPk(req.params.id);

        if (!article) {
            return sendResponse(res, "Article not found", 404);
        }

        if (article.authorId !== req.user.id) {
            return sendResponse(res, "You are not allowed to update this article", 403);
        }

        const { title, content, articleImage } = req.body || {};

        if (title === undefined && content === undefined && articleImage === undefined) {
            return sendResponse(res, "Please provide fields to update", 400);
        }

        if (title !== undefined) {
            if (!title.trim()) {
                return sendResponse(res, "Title cannot be empty", 400);
            }
            if (title.trim().length > 50) {
                return sendResponse(res, "Title cannot exceed 50 characters", 400);
            }
            article.title = title.trim();
        }

        if (content !== undefined) {
            if (!content.trim()) {
                return sendResponse(res, "Content cannot be empty", 400);
            }
            article.content = content.trim();
        }

        if (articleImage !== undefined) {
            article.articleImage = articleImage || null;
        }

        await article.save();

        return sendResponse(res, "Article updated successfully", 200, article);
    } catch (error) {
        console.error("Update Article Error:", error);
        return sendResponse(res, "Internal server error", 500);
    }
};

const deleteArticle = async (req, res) => {
    try {
        const article = await Article.findByPk(req.params.id);

        if (!article) {
            return sendResponse(res, "Article not found", 404);
        }

        if (article.authorId !== req.user.id) {
            return sendResponse(res, "You are not allowed to delete this article", 403);
        }

        await Comment.destroy({ where: { articleId: article.id } });
        await article.destroy();

        return sendResponse(res, "Article deleted successfully", 200);
    } catch (error) {
        console.error("Delete Article Error:", error);
        return sendResponse(res, "Internal server error", 500);
    }
};

module.exports = {
    getAllArticles,
    getSingleArticle,
    createArticle,
    updateArticle,
    deleteArticle
};

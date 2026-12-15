
const userDB = require('../models/user.model');
const articleDB = require('../models/article.model');
const commentDB = require('../models/comment.model');


userDB.hasMany(articleDB, {
    foreignKey: 'authorId',
    as: 'articles'
});

articleDB.belongsTo(userDB, {
    foreignKey: 'authorId',
    as: 'author'
});


articleDB.hasMany(commentDB, {
    foreignKey: 'articleId',
    as: 'comments'
});

commentDB.belongsTo(articleDB, {
    foreignKey: 'articleId',
    as: 'article'
});


userDB.hasMany(commentDB, {
    foreignKey: 'userId',
    as: 'comments'
});

commentDB.belongsTo(userDB, {
    foreignKey: 'userId',
    as: 'user'
});

module.exports = { userDB, articleDB, commentDB };

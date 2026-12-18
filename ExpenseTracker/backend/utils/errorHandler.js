const errorHandler = (err, res, message = "Internal Server Error") => {
    const code = err.statusCode || 500;
    res.status(code).json({
        Message: message
    });
};

module.exports = errorHandler;
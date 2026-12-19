const errorHandler = (err, res, message = "Internal Server Error") => {
    console.error(message, err);
    const code = err.statusCode || 500;
    res.status(code).json({
        Message: message
    });
};

module.exports = errorHandler;
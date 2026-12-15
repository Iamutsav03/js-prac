const errorHandler = (res, error, message = "Something went wrong") => {
    const code = error.status || 500;

    return res.status(code).json({
        success: false,
        message: message,
        error: error.message
    });
};

module.exports = errorHandler;

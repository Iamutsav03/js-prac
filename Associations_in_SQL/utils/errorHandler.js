const errorResponse = (err, res, customMessage = "Something went wrong") => {
    const statusCode = err.statusCode || 500;

    return res.status(statusCode).json({
        success: false,
        message: customMessage,
        error: err.message || "Internal Server Error"
    });
};

module.exports = errorResponse;
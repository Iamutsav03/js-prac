const sendResponse = (res, statusCode=200, message='Success', data=[]) => {
    res.status(statusCode).json({
        Message:message,
        Data:data
    });
};

module.exports = sendResponse;
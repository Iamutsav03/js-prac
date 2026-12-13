const responseJson = (res, message = 'Success', code = 200, data = []) => {
    res.status(code).json({
        message: message,
        data: data
    });
}

module.exports = responseJson;
const sendResponse = (res, message = "Success", code=200, data = [])=>{
    return res.status(code).json({
        message: message,
        data:data
    })
}

module.exports = sendResponse;
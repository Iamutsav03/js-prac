const express = require('express')
const app = express()

const startserver = async () => {
    app.listen(process.env.PORT, () => {
        console.log("Sever is running on " + process.env.PORT);
    })
}

if (require.main === module) {
    startserver();
}
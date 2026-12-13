const express = require('express');
require('dotenv').config();
const app = express();

const responseJson = require('../Associations_in_SQL/utils/responseJson');
const errorResponse = require('../Associations_in_SQL/utils/errorHandler');
const db = require('./config/Db');
app.use((req, res) => {
    responseJson(res, 'Route Not Found', 404, "");
});

const startServer = async () => {
    try {
        await db.authenticate();
        await db.sync();

        app.listen(process.env.PORT, () => {
            console.log("Server is running on port " + process.env.PORT);
        });

    } catch (err) {
        console.error("Not able to start server:", err.message);
        process.exit(1);
    }
};

if (require.main === module) {
    startServer();
}
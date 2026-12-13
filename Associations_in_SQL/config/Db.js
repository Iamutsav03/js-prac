const { Sequelize } = require("sequelize");

const db = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,

    {
        host: process.env.HOST_NAME,
        dialect: "mysql",
        logging: true
    }
)

module.exports = db;
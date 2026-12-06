require('dotenv').config()
const express = require('express');
const app = express();

const db = require('../Bus_Booking_System(sequelize)/config/db');

const userRoutes = require('../Bus_Booking_System(sequelize)/routers/user.router');
const busRoutes = require('../Bus_Booking_System(sequelize)/routers/bus.router');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/user', userRoutes);
app.use('/bus', busRoutes);

app.use((req , res) => {
    res.status(404).json({ Message: "Route not Found" });
})

app.use((req, res) => {
    res.status(500).json({ Message: "Internal Server error" });
})

const server_con = async () => {
    try {
        await db.authenticate();
        await db.sync();
        console.log("Connected to database");

        app.listen(process.env.PORT, () => {
            console.log(`sever is running on port ${process.env.PORT}`);
        })
    }
    catch (error) {
        console.log(`Unable to start th server ${error}`);
    }
}
if (require.main === module) {
    server_con();
}

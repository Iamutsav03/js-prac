require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const app = express();
const db = require("./config/db");
require("./models/association");

const userRoutes = require("./routers/users.route");
const expenseRoutes = require("./routers/expense.route");
const paymentRoutes = require("./routers/payment.route");
const premiumRoutes = require("./routers/premium.route");
const passwordRoutes = require("./routers/password.route");
const incomeRoutes = require("./routers/income.route");

app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/users', userRoutes);
app.use('/expense', expenseRoutes);
app.use('/payment', paymentRoutes);
app.use('/premium', premiumRoutes);
app.use('/password', passwordRoutes);
app.use('/income', incomeRoutes);

const startServer = async () => {
    try {
        await db.authenticate();
        console.log("Database connection has been established successfully.");
        await db.sync();
        console.log("Database synchronized successfully.");

        const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Error starting the server:", error);
    }
};
if (require.main === module) {
    startServer();
}
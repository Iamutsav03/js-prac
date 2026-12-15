const express = require('express');
const cors = require('cors');
const app = express();
require('dotenv').config();
const db = require('../backend/config/db');
require('../backend/models/association');

const sendResponse = require('../backend/utils/sendResponse');

const authRoutes = require('./routes/auth.route');
const userRoutes = require('./routes/user.route');
const articleRoutes = require('./routes/article.route');
const newsRoutes = require('./routes/news.route');
const commentRoutes = require('./routes/comment.route');

//niche ke do lines smj
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// main routes
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/articles', articleRoutes);
app.use('/news', newsRoutes);
app.use('/comments', commentRoutes);

app.use((req,res) => {
    sendResponse(res, "This Route does'nt exists", 404);
})

const startserver = async () => {
    try {
        await db.authenticate();
        await db.sync();

        const port = process.env.PORT;
        app.listen(port, () => {
            console.log("Server is running on port :" + port);
        })
    } catch (error) {
        console.log("Error while starting the server:" + error);
    }
}

//niche ke ek line smj
if (require.main === module) {
    startserver();
}
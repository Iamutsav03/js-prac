const { Op } = require('sequelize');
const db = require('../config/db');
const User = require('../models/users.model');
const sendResponse = require('../utils/sendResponse');
const errorHandler = require('../utils/errorHandler');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const registerUser = async (req, res) => {
    const transaction = await db.transaction();
    try {
        const { name, email, phone, password } = req.body;

        if (!name || !email || !phone || !password) {
            await transaction.rollback();
            return sendResponse(res, 400, "All fields are required");
        }

        const checkUser = await User.findOne({
            where: {
                [Op.or]: [
                    { email: email },
                    { phone: phone }
                ]
            },
            transaction
        });
        if (checkUser) {
            await transaction.rollback();
            return sendResponse(res, 400, "User already exists");
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create(
            {
                name,
                email,
                phone,
                password: hashedPassword
            },
            { transaction }
        );

        await transaction.commit();

        const token = jwt.sign(
            { id: newUser.id },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );
        return sendResponse(res, 201, "User registered successfully", [token, {
            name: newUser.name,
            email: newUser.email,
            phone: newUser.phone,
            isPremium: newUser.isPremium
        }]);
    } catch (error) {
        await transaction.rollback();
        errorHandler(error, res, "Error registering user");
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, phone, password } = req.body;
        if ((!email && !phone) || !password) {
            return sendResponse(res, 400, "Email or phone and password are required");
        }

        const whereCondition = email ? { email } : { phone };
        const checkUser = await User.findOne({ where: whereCondition });

        if (!checkUser) {
            return sendResponse(res, 400, "Invalid email or phone");
        }
        const isMatch = await bcrypt.compare(password, checkUser.password);
        if (!isMatch) {
            return sendResponse(res, 400, "Invalid password");
        }
        const token = jwt.sign(
            { id: checkUser.id },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );
        return sendResponse(res, 200, "User logged in successfully", [token, {
            id: checkUser.id,
            name: checkUser.name,
            email: checkUser.email,
            phone: checkUser.phone,
            isPremium: checkUser.isPremium
        }]);
    } catch (error) {
        errorHandler(error, res, "Error logging in user");
    }
};

module.exports = {
    registerUser,
    loginUser
};
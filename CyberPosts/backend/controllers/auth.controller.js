const sendResponse = require('../utils/sendResponse');
const User = require('../models/user.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return sendResponse(res, "Please provide all fields", 400);
        }

        const checkEmail = await User.findOne({
            where: { email }
        });

        if (checkEmail) {
            return sendResponse(res, "User email already exists", 409);
        }

        const hashPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashPassword
        });

        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        const userData = user.toJSON();
        delete userData.password;

        return sendResponse(
            res,
            "User registered successfully",
            201,
            {
                token,
                user: userData
            }
        );

    } catch (error) {
        console.error("Register Error:", error);
        return sendResponse(res, "Internal server error", 500);
    }
};


const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return sendResponse(res, "Please provide email and password", 400);
        }

        const user = await User.findOne({
            where: { email }
        });

        if (!user) {
            return sendResponse(res, "Invalid email or password", 401);
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return sendResponse(res, "Invalid email or password", 401);
        }

        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        const userData = user.toJSON();
        delete userData.password;

        return sendResponse(
            res,
            "Login successful",
            200,
            {
                token,
                user: userData
            }
        );

    } catch (error) {
        console.error("Login Error:", error);
        return sendResponse(res, "Internal server error", 500);
    }
};


const logoutUser = async (req, res) => {
    try {
        return sendResponse(
            res,
            "Logout successful",
            200
        );

    } catch (error) {
        console.error("Logout Error:", error);
        return sendResponse(res, "Internal server error", 500);
    }
};


module.exports = {
    registerUser,
    loginUser,
    logoutUser
};

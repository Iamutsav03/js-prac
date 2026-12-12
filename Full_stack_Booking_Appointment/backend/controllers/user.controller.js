const User = require('../models/user.model');
const { Op } = require('sequelize');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const sendResponse = require('../utils/response');

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                Message: "Email  and password are required"
            });
        }

        // Find user using email
        const user = await User.findOne({
            where: { email: email }
        });

        if (!user) {
            return res.status(404).json({
                Message: "User not found. Please register"
            });
        }
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                Message: "Invalid password"
            });
        }
        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET,
            {
                expiresIn: '1d'
            }
        )
        return res.status(200).json({
            Message: "Login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone
            }
        });

    } catch (error) {
        return res.status(500).json({
            Message: "Something went wrong",
            error: error.message
        });
    }
};

const registerUser = async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;

        if (!name || !email || !phone || !password) {
            return res.status(400).json({
                Message: "All fields should be entered"
            })
        }
        const alreadyUser = await User.findOne({
            where: {
                [Op.or]: [
                    { phone },
                    { email }
                ]
            }
        })
        if (alreadyUser) {
            return res.status(400).json({
                Message: "User already exists please Login"
            })
        }

        const hashPas = await bcrypt.hash(password, 10);
        const newUser = await User.create({
            name,
            email,
            phone,
            password: hashPas
        });

        const token = jwt.sign(
            { id: newUser.id },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        return res.status(201).json({
            Mesasage: "User created Successfuly",
            token,
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                phone: newUser.phone
            },
            UserData: {
                Id: newUser.id,
                Name: newUser.name,
                Email: newUser.email,
                Phone: newUser.phone
            }
        });
    } catch (error) {
        return res.status(500).json({
            Message: "Something went wrong",
            error: error.message
        });
    }
}

const Userprofile = async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id, {
            attributes: {
                exclude: ['password']
            }
        });

        if (!user) {
            return sendResponse(res, 404, "User not found");
        }

        return sendResponse(
            res,
            200,
            "Profile fetched successfully",
            user
        );

    } catch (error) {
        return sendResponse(res, 500, "Something went wrong");
    }
};

module.exports = { loginUser, registerUser, Userprofile };
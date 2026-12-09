const User = require('../models/user.model');
const { Op } = require('sequelize');

const getuser = async (req, res) => {
    try {
        const id = req.params.id;

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User found successfully",
            data: user
        });

    } catch (error) {
        res.status(500).json({
            message: "Something went wrong",
            error: error.message
        });
    }
};


const getAlluser = async (req, res) => {
    try {
        const users = await User.findAll();

        if (users.length === 0) {
            return res.status(404).json({
                message: "No users found",
                data: []
            });
        }

        res.status(200).json({
            message: "Users fetched successfully",
            data: users
        });

    } catch (err) {
        res.status(500).json({
            message: "Something went wrong while fetching users",
            error: err.message
        });
    }
};


const postuser = async (req, res) => {
    try {
        const { name, email, phone } = req.body;
        if (!name || !email || !phone) {
            return res.status(400).json({
                Message: "ALL fields Must be Entered"
            });
        }
        const existingUser = await User.findOne({
            where: { 
                [Op.or]:[
                    {phone},
                    {email}
                ]
             }
        });

        if (existingUser) {
            return res.status(409).json({
                message: "User Already  exists"
            });
        }
        const newUser = await User.create({
            name,
            email,
            phone
        });
        res.status(201).json({
            Message: "New User has been added",
            Data: newUser
        });
    }
    catch (err) {
        res.status(500).json({
            message: "Something went wrong while adding user",
            error: err.message
        });
    }
};

module.exports = { getuser, getAlluser, postuser };
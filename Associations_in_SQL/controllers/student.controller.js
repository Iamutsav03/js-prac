const sendResponse = require("../utils/responseJson");
const errorResponse = require("../utils/errorHandler");
const studentDB = require('../models/student.model');

const getallStudents = async (req, res) => {
    try {
        const studentData = await studentDB.findAll();

        if (studentData.length === 0) {
            return sendResponse(res, "No students have been added yet", 200, []);
        }

        return sendResponse(
            res,
            "All students fetched successfully",
            200,
            studentData
        );

    } catch (err) {
        return errorResponse(err, res, "Unable to fetch students");
    }
};


const getStudent = async (req, res) => {
    try {
        const { id } = req.params;

        const studentData = await studentDB.findByPk(id);

        if (!studentData) {
            return sendResponse(res, "Student not found", 404);
        }

        return sendResponse(
            res,
            "Student fetched successfully",
            200,
            studentData
        );

    } catch (err) {
        return errorResponse(err, res, "Unable to fetch student");
    }
};


const postStudent = async (req, res) => {
    try {
        const { name, email, age } = req.body;

        if (!name || !email || age === undefined || age === null) {
            return sendResponse(res, "All fields are required", 400);
        }

        const checkEmail = await studentDB.findOne({
            where: { email }
        });

        if (checkEmail) {
            return sendResponse(res, "Student email already exists", 409);
        }

        const studentData = await studentDB.create({
            name,
            email,
            age
        });

        return sendResponse(
            res,
            "Student added successfully",
            201,
            studentData
        );

    } catch (err) {
        return errorResponse(err, res, "Unable to add student");
    }
};


const deleteStudent = async (req, res) => {
    try {
        const { id } = req.params;

        const studentData = await studentDB.findByPk(id);

        if (!studentData) {
            return sendResponse(res, "Student not found", 404);
        }

        await studentDB.destroy({
            where: { id }
        });

        return sendResponse(
            res,
            "Student deleted successfully",
            200,
            studentData
        );

    } catch (err) {
        return errorResponse(err, res, "Unable to delete student");
    }
};


const updateStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, age } = req.body;

        const studentData = await studentDB.findByPk(id);

        if (!studentData) {
            return sendResponse(res, "Student not found", 404);
        }

        if (name === undefined && email === undefined && age === undefined) {
            return sendResponse(res, "Please provide at least one field to update", 400);
        }

        if (email && email !== studentData.email) {
            const checkEmail = await studentDB.findOne({
                where: { email }
            });

            if (checkEmail) {
                return sendResponse(res, "Student email already exists", 409);
            }
        }

        await studentData.update({
            name,
            email,
            age
        });

        return sendResponse(
            res,
            "Student updated successfully",
            200,
            studentData
        );

    } catch (err) {
        return errorResponse(err, res, "Unable to update student");
    }
};


module.exports = {
    getallStudents,
    getStudent,
    postStudent,
    deleteStudent,
    updateStudent
};

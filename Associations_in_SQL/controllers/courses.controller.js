
const courseDB = require('../models/courses.model');
const sendResponse = require('../utils/responseJson');
const errorResponse = require('../utils/errorHandler');

const getallCourses = async (req, res) => {
    try {
        const courseData = await courseDB.findAll();

        if (courseData.length === 0) {
            return sendResponse(res, "No courses have been added yet", 200, []);
        }

        return sendResponse(
            res,
            "All courses fetched successfully",
            200,
            courseData
        );

    } catch (err) {
        return errorResponse(err, res, "Unable to fetch courses");
    }
};


const getCourse = async (req, res) => {
    try {
        const { id } = req.params;

        const courseData = await courseDB.findByPk(id);

        if (!courseData) {
            return sendResponse(res, "Course not found", 404);
        }

        return sendResponse(
            res,
            "Course fetched successfully",
            200,
            courseData
        );

    } catch (err) {
        return errorResponse(err, res, "Unable to fetch course");
    }
};


const postCourse = async (req, res) => {
    try {
        const { CourseName, courseCode, credits } = req.body;

        if (
            !CourseName ||
            !courseCode ||
            credits === undefined ||
            credits === null
        ) {
            return sendResponse(res, "All fields are required", 400);
        }

        const checkCourse = await courseDB.findOne({
            where: { CourseName }
        });

        if (checkCourse) {
            return sendResponse(res, "Course name already exists", 409);
        }

        const checkCode = await courseDB.findOne({
            where: { courseCode }
        });

        if (checkCode) {
            return sendResponse(res, "Course code already exists", 409);
        }

        const courseData = await courseDB.create({
            CourseName,
            courseCode,
            credits
        });

        return sendResponse(
            res,
            "Course created successfully",
            201,
            courseData
        );

    } catch (err) {
        return errorResponse(err, res, "Unable to create course");
    }
};


const deleteCourse = async (req, res) => {
    try {
        const { id } = req.params;

        const courseData = await courseDB.findByPk(id);

        if (!courseData) {
            return sendResponse(res, "Course not found", 404);
        }

        await courseData.destroy();

        return sendResponse(
            res,
            "Course deleted successfully",
            200,
            courseData
        );

    } catch (err) {
        return errorResponse(err, res, "Unable to delete course");
    }
};


const updateCourse = async (req, res) => {
    try {
        const { id } = req.params;
        const { CourseName, courseCode, credits } = req.body;

        const courseData = await courseDB.findByPk(id);

        if (!courseData) {
            return sendResponse(res, "Course not found", 404);
        }

        if (
            CourseName === undefined &&
            courseCode === undefined &&
            credits === undefined
        ) {
            return sendResponse(
                res,
                "Please provide at least one field to update",
                400
            );
        }

        if (
            CourseName !== undefined &&
            CourseName !== courseData.CourseName
        ) {
            const checkCourse = await courseDB.findOne({
                where: { CourseName }
            });

            if (checkCourse) {
                return sendResponse(res, "Course name already exists", 409);
            }
        }

        if (
            courseCode !== undefined &&
            courseCode !== courseData.courseCode
        ) {
            const checkCode = await courseDB.findOne({
                where: { courseCode }
            });

            if (checkCode) {
                return sendResponse(res, "Course code already exists", 409);
            }
        }

        const updateData = {};

        if (CourseName !== undefined) {
            updateData.CourseName = CourseName;
        }

        if (courseCode !== undefined) {
            updateData.courseCode = courseCode;
        }

        if (credits !== undefined) {
            updateData.credits = credits;
        }

        await courseData.update(updateData);

        return sendResponse(
            res,
            "Course updated successfully",
            200,
            courseData
        );

    } catch (err) {
        return errorResponse(err, res, "Unable to update course");
    }
};


module.exports = {
    getallCourses,
    getCourse,
    postCourse,
    updateCourse,
    deleteCourse
};


const departmentDB = require('../models/department.model');
const sendResponse = require('../utils/responseJson');
const errorResponse = require('../utils/errorHandler');

const getallDepartments = async (req, res) => {
    try {
        const departmentData = await departmentDB.findAll();

        if (departmentData.length === 0) {
            return sendResponse(
                res,
                "No departments have been listed yet",
                200,
                []
            );
        }

        return sendResponse(
            res,
            "Department data fetched successfully",
            200,
            departmentData
        );

    } catch (err) {
        return errorResponse(err, res, "Unable to fetch department data");
    }
};


const getDepartment = async (req, res) => {
    try {
        const { id } = req.params;

        const departmentData = await departmentDB.findByPk(id);

        if (!departmentData) {
            return sendResponse(res, "Department not found", 404);
        }

        return sendResponse(
            res,
            "Department data fetched successfully",
            200,
            departmentData
        );

    } catch (err) {
        return errorResponse(err, res, "Unable to fetch department data");
    }
};


const postDepartment = async (req, res) => {
    try {
        const { departmentName, hodName } = req.body;

        if (!departmentName || !hodName) {
            return sendResponse(res, "All fields are required", 400);
        }

        const checkDepartment = await departmentDB.findOne({
            where: { departmentName }
        });

        if (checkDepartment) {
            return sendResponse(res, "Department already exists", 409);
        }

        const departmentData = await departmentDB.create({
            departmentName,
            hodName
        });

        return sendResponse(
            res,
            "Department created successfully",
            201,
            departmentData
        );

    } catch (err) {
        return errorResponse(err, res, "Unable to create department");
    }
};


const deleteDepartment = async (req, res) => {
    try {
        const { id } = req.params;

        const departmentData = await departmentDB.findByPk(id);

        if (!departmentData) {
            return sendResponse(res, "Department not found", 404);
        }

        await departmentData.destroy();

        return sendResponse(
            res,
            "Department deleted successfully",
            200,
            departmentData
        );

    } catch (err) {
        return errorResponse(err, res, "Unable to delete department");
    }
};


const updateDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        const { departmentName, hodName } = req.body;

        const departmentData = await departmentDB.findByPk(id);

        if (!departmentData) {
            return sendResponse(res, "Department not found", 404);
        }

        if (departmentName === undefined && hodName === undefined) {
            return sendResponse(
                res,
                "At least one field is required to update",
                400
            );
        }

        if (
            departmentName !== undefined &&
            departmentName !== departmentData.departmentName
        ) {
            const checkDepartment = await departmentDB.findOne({
                where: { departmentName }
            });

            if (checkDepartment) {
                return sendResponse(
                    res,
                    "This department already exists",
                    409
                );
            }
        }
        const updateData = {};

        if (departmentName !== undefined) {
            updateData.departmentName = departmentName;
        }

        if (hodName !== undefined) {
            updateData.hodName = hodName;
        }

        await departmentData.update(updateData);

        return sendResponse(
            res,
            "Department updated successfully",
            200,
            departmentData
        );

    } catch (err) {
        return errorResponse(err, res, "Unable to update department");
    }
};


module.exports = {
    getallDepartments,
    getDepartment,
    postDepartment,
    deleteDepartment,
    updateDepartment
};

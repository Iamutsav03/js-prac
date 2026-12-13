const sendResponse = require("../utils/responseJson");
const errorResponse = require("../utils/errorHandler");
const identityDB = require("../models/identityCard.model");

const getallIDs = async (req, res) => {
    try {
        const idData = await identityDB.findAll();

        if (idData.length === 0) {
            return sendResponse(res, "No ID cards have been added yet", 200, []);
        }

        return sendResponse(
            res,
            "All ID cards fetched successfully",
            200,
            idData
        );

    } catch (err) {
        return errorResponse(err, res, "Unable to fetch ID cards");
    }
};



const getID = async (req, res) => {
    try {
        const { id } = req.params;

        const idData = await identityDB.findByPk(id);

        if (!idData) {
            return sendResponse(res, "ID card not found", 404);
        }

        return sendResponse(
            res,
            "ID card fetched successfully",
            200,
            idData
        );

    } catch (err) {
        return errorResponse(err, res, "Unable to fetch ID card");
    }
};


const postID = async (req, res) => {
    try {
        const { cardNumber, issueDate } = req.body;

        if (!cardNumber || !issueDate) {
            return sendResponse(res, "All fields are required", 400);
        }

        const checkCard = await identityDB.findOne({
            where: { cardNumber }
        });

        if (checkCard) {
            return sendResponse(res, "ID card number already exists", 409);
        }

        const idData = await identityDB.create({
            cardNumber,
            issueDate
        });

        return sendResponse(
            res,
            "ID card created successfully",
            201,
            idData
        );

    } catch (err) {
        return errorResponse(err, res, "Unable to create ID card");
    }
};



const deleteID = async (req, res) => {
    try {
        const { id } = req.params;

        const idData = await identityDB.findByPk(id);

        if (!idData) {
            return sendResponse(res, "ID card not found", 404);
        }

        await identityDB.destroy({
            where: { id }
        });

        return sendResponse(
            res,
            "ID card deleted successfully",
            200,
            idData
        );

    } catch (err) {
        return errorResponse(err, res, "Unable to delete ID card");
    }
};


const updateID = async (req, res) => {
    try {
        const { id } = req.params;
        const { cardNumber, issueDate } = req.body;

        const idData = await identityDB.findByPk(id);

        if (!idData) {
            return sendResponse(res, "ID card not found", 404);
        }

        if (cardNumber === undefined && issueDate === undefined) {
            return sendResponse(
                res,
                "Please provide at least one field to update",
                400
            );
        }

        if (
            cardNumber !== undefined &&
            cardNumber !== idData.cardNumber
        ) {
            const checkCard = await identityDB.findOne({
                where: { cardNumber }
            });

            if (checkCard) {
                return sendResponse(
                    res,
                    "ID card number already exists",
                    409
                );
            }
        }

        await idData.update({
            cardNumber,
            issueDate
        });

        return sendResponse(
            res,
            "ID card updated successfully",
            200,
            idData
        );

    } catch (err) {
        return errorResponse(err, res, "Unable to update ID card");
    }
};


module.exports = {
    getallIDs,
    getID,
    postID,
    deleteID,
    updateID
};

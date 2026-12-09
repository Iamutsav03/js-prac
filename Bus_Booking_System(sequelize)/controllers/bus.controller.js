const Bus = require('../models/bus.model');
const { Op } = require('sequelize');

const getbus = async (req, res) => {
    try {
        const SeatAvailable = Number(req.params.num);
        if (!Number.isInteger(SeatAvailable) || SeatAvailable <= 0) {
            return res.status(400).json({
                message: "Please enter a valid seat number"
            });
        }
        const bus = await Bus.findAll({
            where: {
                availableSeats: {
                    [Op.gte]: SeatAvailable
                }
            }
        });

        if (bus.length === 0) {
            return res.status(404).json({
                message: "Bus not found"
            });
        }

        res.status(200).json({
            message: "Bus found successfully",
            data: bus
        });

    } catch (err) {
        res.status(500).json({
            message: "Something went wrong while fetching bus with seats more then or equal to"+SeatAvailable,
            error: err.message
        });
    }
};

const getAllbus = async (req, res) => {
    try {
        const buses = await Bus.findAll();

        if (buses.length === 0) {
            return res.status(404).json({
                message: "No buses found",
                data: []
            });
        }

        res.status(200).json({
            message: "All buses fetched successfully",
            data: buses
        });

    } catch (err) {
        res.status(500).json({
            message: "Something went wrong while fetching buses",
            error: err.message
        });
    }
};

const postbus = async (req, res) => {
    try {
        const { busName, busNumber, source, destination, totalSeats, availableSeats, price } = req.body;

        if (
            !busName || !busNumber || !source || !destination ||
            totalSeats == null || availableSeats == null || price == null
        ) {
            return res.status(400).json({
                message: "Please enter all the fields"
            });
        }

        const existingBus = await Bus.findOne({
            where: { busNumber }
        });

        if (existingBus) {
            return res.status(409).json({
                message: "Bus number already exists"
            });
        }
        
        const newBusinfo = await Bus.create({
            busName, busNumber, source, destination, totalSeats, availableSeats, price
        })

        res.status(201).json({
            Message: "Bus Info Added Successfuly",
            bus: newBusinfo
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Something went wrong while adding bus",
            error: err.message
        });
    }
};

module.exports = { getbus, getAllbus, postbus };
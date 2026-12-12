
const jwt = require('jsonwebtoken');
const Admin = require('../models/admin.model');

const adminAuthMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Admin token required'
            });
        }

        const token = authHeader.split(' ')[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Ensure this is an admin token, not a user token
        if (decoded.type !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Admin access only'
            });
        }

        // Verify admin still exists
        const admin = await Admin.findByPk(decoded.id);

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: 'Admin account not found'
            });
        }

        req.admin = {
            id: admin.id,
            role: admin.role
        };

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired admin token'
        });
    }
};

module.exports = adminAuthMiddleware;

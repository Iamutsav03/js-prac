const bcrypt = require('bcrypt');
const db = require('../config/db');
const User = require('../models/users.model');
const ForgotPasswordRequest = require('../models/forgotPassword.model');
const sendResponse = require('../utils/sendResponse');
const errorHandler = require('../utils/errorHandler');
const { sendPasswordResetEmail } = require('../services/brevoMailService');

// Step 1: User submits their email to get a reset link
const forgotPassword = async (req, res) => {
    const transaction = await db.transaction();
    try {
        const email = (req.body?.email || '').trim();
        if (!email) {
            await transaction.rollback();
            return sendResponse(res, 400, 'Email is required');
        }

        const user = await User.findOne({ where: { email }, transaction });
        if (!user) {
            await transaction.rollback();
            return sendResponse(res, 404, 'User not found with this email');
        }

        const resetRequest = await ForgotPasswordRequest.create(
            { userId: user.id, isActive: true },
            { transaction }
        );

        await transaction.commit();

        const baseUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 3000}`;
        const resetLink = `${baseUrl}/password/resetpassword/${resetRequest.id}`;

        await sendPasswordResetEmail({
            toEmail: user.email,
            toName: user.name,
            resetLink
        });

        return sendResponse(res, 200, 'Password reset email sent successfully');
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }
        errorHandler(error, res, 'Error sending password reset email');
    }
};

// Step 2: User clicks the link in their email and sees a simple reset form
const showResetPasswordForm = async (req, res) => {
    try {
        const { id } = req.params;
        const resetRequest = await ForgotPasswordRequest.findOne({
            where: { id, isActive: true }
        });

        if (!resetRequest) {
            return res.status(400).send('<h3>This reset link is invalid or has already been used.</h3>');
        }

        return res.status(200).send(`
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Reset Password - ExpenseBook</title>
                <style>
                    body { font-family: Inter, "Segoe UI", sans-serif; background: #f5f7f2; color: #202b25; display: grid; place-items: center; min-height: 100vh; margin: 0; }
                    .card { width: min(380px, calc(100% - 32px)); padding: 26px; background: #fff; border: 1px solid #e7ebe4; border-radius: 16px; box-shadow: 0 12px 30px rgba(42, 59, 45, .05); }
                    h2 { margin: 0 0 8px; font-size: 20px; }
                    p { margin: 0 0 18px; color: #78827b; font-size: 13px; }
                    label { display: block; margin-bottom: 6px; font-size: 12px; font-weight: 650; }
                    input { width: 100%; height: 42px; padding: 0 12px; margin-bottom: 16px; border: 1px solid #e1e7df; border-radius: 9px; box-sizing: border-box; }
                    button { width: 100%; height: 42px; border: 0; border-radius: 10px; background: #527b59; color: #fff; font-weight: 650; cursor: pointer; }
                </style>
            </head>
            <body>
                <form class="card" action="/password/updatepassword/${id}" method="POST">
                    <h2>Reset Password</h2>
                    <p>Enter a new password for your ExpenseBook account.</p>
                    <label for="newPassword">New Password</label>
                    <input type="password" id="newPassword" name="newPassword" placeholder="Enter new password" required>
                    <button type="submit">Update Password</button>
                </form>
            </body>
            </html>
        `);
    } catch (error) {
        errorHandler(error, res, 'Error loading reset password form');
    }
};

// Step 3: User submits the new password
const updatePassword = async (req, res) => {
    const transaction = await db.transaction();
    try {
        const { id } = req.params;
        const newPassword = req.body?.newPassword;

        if (!newPassword) {
            await transaction.rollback();
            return sendResponse(res, 400, 'New password is required');
        }

        const resetRequest = await ForgotPasswordRequest.findOne({
            where: { id, isActive: true },
            transaction
        });

        if (!resetRequest) {
            await transaction.rollback();
            return sendResponse(res, 404, 'Reset link is invalid or has already been used');
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await User.update(
            { password: hashedPassword },
            { where: { id: resetRequest.userId }, transaction }
        );

        await resetRequest.update({ isActive: false }, { transaction });
        await transaction.commit();

        return res.status(200).send('<h3>Password updated successfully! You can now log in with your new password.</h3>');
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }
        errorHandler(error, res, 'Error updating password');
    }
};

module.exports = {
    forgotPassword,
    showResetPasswordForm,
    updatePassword
};

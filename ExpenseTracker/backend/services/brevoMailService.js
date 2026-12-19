const { BrevoClient } = require('@getbrevo/brevo');

// Create the Brevo client using the API key from .env
// Note: Brevo's API requires a REST API key (xkeysib-...) and a verified sender email
const brevo = new BrevoClient({
    apiKey: process.env.BREVO_MAIL_SERVICE
});

// Sends a password reset link to the user's email
async function sendPasswordResetEmail({ toEmail, toName, resetLink }) {
    const senderEmail = process.env.BREVO_SENDER_EMAIL || 'noreply@expensebook.com';

    await brevo.transactionalEmails.sendTransacEmail({
        sender: {
            name: 'ExpenseBook',
            email: senderEmail
        },
        to: [
            {
                email: toEmail,
                name: toName || 'User'
            }
        ],
        subject: 'Reset your ExpenseBook password',
        htmlContent: `
            <div style="font-family: Arial, sans-serif; color: #202b25; line-height: 1.6;">
                <h2>Password Reset Request</h2>
                <p>Hi ${toName || 'there'},</p>
                <p>Click the button below to set a new password for your ExpenseBook account:</p>
                <p>
                    <a href="${resetLink}"
                       style="display: inline-block; padding: 10px 18px; background: #527b59; color: #fff; text-decoration: none; border-radius: 8px; font-weight: bold;">
                        Reset Password
                    </a>
                </p>
                <p>If you did not request this, you can safely ignore this email.</p>
            </div>
        `
    });
}

module.exports = {
    sendPasswordResetEmail
};

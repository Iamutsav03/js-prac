const { GoogleGenAI } = require('@google/genai');

// Categories supported by our app
const ALLOWED_CATEGORIES = [
    'Food',
    'Groceries',
    'Travel',
    'Shopping',
    'Clothing',
    'Bills',
    'Entertainment',
    'Healthcare',
    'Education',
    'Rent',
    'Subscriptions',
    'Fitness',
    'Gifts',
    'Other'
];

// Create the Gemini client using the API key from .env
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Suggests ONE category for a given expense note
async function suggestExpenseCategory(userInput) {
    const prompt = `Pick ONLY ONE category from this list: ${ALLOWED_CATEGORIES.join(', ')}.
Reply with just the category name, nothing else.
Expense note: "${userInput}"`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });

    const aiReply = (response.text || '').trim().toLowerCase();

    // Return the exact category from our list, or "Other" if no match
    const matched = ALLOWED_CATEGORIES.find(
        (category) => category.toLowerCase() === aiReply
    );

    return matched || 'Other';
}

module.exports = {
    ALLOWED_CATEGORIES,
    suggestExpenseCategory
};

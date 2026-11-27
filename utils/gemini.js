require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function ask(prompt) {
    const maxAttempts = 4;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            console.log(`Gemini attempt ${attempt}/${maxAttempts}`);

            const response = await ai.models.generateContent({
                model: "gemini-3.5-flash",
                contents: prompt
            });

            return response.text;

        } catch (error) {
            const message = error.message || "";

            const isTemporary =
                message.includes("503") ||
                message.includes("UNAVAILABLE");

            if (!isTemporary || attempt === maxAttempts) {
                throw error;
            }

            const delay = 3000 * Math.pow(2, attempt - 1);

            console.log(
                `Gemini server busy. Retrying in ${delay / 1000} seconds...`
            );

            await wait(delay);
        }
    }
}

module.exports = { ask };
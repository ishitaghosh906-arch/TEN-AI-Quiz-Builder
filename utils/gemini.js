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
                contents: prompt,

                config: {
                    responseMimeType: "application/json",
                    maxOutputTokens: 16384,

                    responseJsonSchema: {
                        type: "ARRAY",
                        items: {
                            type: "OBJECT",
                            properties: {
                                domain: {
                                    type: "STRING"
                                },
                                duration_type: {
                                    type: "STRING"
                                },
                                week_number: {
                                    type: "INTEGER"
                                },
                                question_text: {
                                    type: "STRING"
                                },
                                options: {
                                    type: "OBJECT",
                                    properties: {
                                        A: { type: "STRING" },
                                        B: { type: "STRING" },
                                        C: { type: "STRING" },
                                        D: { type: "STRING" }
                                    },
                                    required: ["A", "B", "C", "D"]
                                },
                                correct_answer: {
                                    type: "STRING",
                                    enum: ["A", "B", "C", "D"]
                                },
                                explanation: {
                                    type: "STRING"
                                },
                                difficulty: {
                                    type: "STRING",
                                    enum: ["easy", "medium", "hard"]
                                }
                            },
                            required: [
                                "domain",
                                "duration_type",
                                "week_number",
                                "question_text",
                                "options",
                                "correct_answer",
                                "explanation",
                                "difficulty"
                            ]
                        }
                    }
                }
            });

            const finishReason =
                response.candidates?.[0]?.finishReason;

            console.log("Gemini finish reason:", finishReason);

            if (!response.text) {
                throw new Error("Gemini returned an empty response.");
            }

            if (finishReason === "MAX_TOKENS") {
                throw new Error(
                    "Gemini response was truncated. Output token limit reached."
                );
            }

            return response.text;

        } catch (error) {
            const message = error.message || "";

            console.error("Gemini error:", message);

            const isTemporary =
                message.includes("503") ||
                message.includes("UNAVAILABLE");

            if (!isTemporary || attempt === maxAttempts) {
                throw error;
            }

            const delay = 3000 * Math.pow(2, attempt - 1);

            console.log(
                `Gemini busy. Retrying in ${delay / 1000} seconds...`
            );

            await wait(delay);
        }
    }
}

module.exports = { ask };
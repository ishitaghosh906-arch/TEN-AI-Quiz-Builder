const fs = require("fs");
const path = require("path");

const { ask } = require("../utils/gemini");
const { buildQuizPrompt } = require("../utils/quizPrompt");
const { saveQuizBank } = require("../utils/quizWriter");
const { checkEvidence } = require("../utils/transcript");

function getArguments() {
    const args = process.argv.slice(2);
    const config = {};

    for (let i = 0; i < args.length; i += 2) {
        const key = args[i].replace(/^--/, "");
        config[key] = args[i + 1];
    }

    return config;
}

function parseAIResponse(response) {
    const cleaned = response
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

    const start = cleaned.indexOf("[");
    const end = cleaned.lastIndexOf("]");

    if (start === -1 || end === -1) {
        throw new Error("AI did not return a valid JSON array.");
    }

    return JSON.parse(cleaned.substring(start, end + 1));
}

// Extract exact transcript quotes from explanation
function validateExplanation(explanation) {
    if (typeof explanation !== "string" || !explanation.trim()) {
        return false;
    }

    const quotes = [
        ...explanation.matchAll(/"([^"]{10,})"/g)
    ];

    if (quotes.length === 0) {
        return false;
    }

    return quotes.some(match => checkEvidence(match[1]));
}

// Validate one question
function validateQuestion(q, index, config, weekNumber) {
    const number = index + 1;

    if (!q || typeof q !== "object" || Array.isArray(q)) {
        throw new Error(`Question ${number} is invalid.`);
    }

    if (q.domain !== config.domain) {
        throw new Error(`Question ${number}: Incorrect domain.`);
    }

    if (q.duration_type !== config.duration) {
        throw new Error(`Question ${number}: Incorrect duration.`);
    }

    if (q.week_number !== weekNumber) {
        throw new Error(`Question ${number}: Incorrect week number.`);
    }

    if (
        typeof q.question_text !== "string" ||
        !q.question_text.trim()
    ) {
        throw new Error(`Question ${number}: Missing question text.`);
    }

    if (
        !q.options ||
        typeof q.options !== "object" ||
        Array.isArray(q.options)
    ) {
        throw new Error(`Question ${number}: Invalid options object.`);
    }

    const optionKeys = Object.keys(q.options).sort();

    if (
        JSON.stringify(optionKeys) !==
        JSON.stringify(["A", "B", "C", "D"])
    ) {
        throw new Error(`Question ${number}: Exactly four options required.`);
    }

    const optionValues = Object.values(q.options);

    if (
        !optionValues.every(
            option => typeof option === "string" && option.trim()
        )
    ) {
        throw new Error(`Question ${number}: Empty or invalid option.`);
    }

    const normalizedOptions = optionValues.map(
        option => option.toLowerCase().trim()
    );

    if (new Set(normalizedOptions).size !== 4) {
        throw new Error(`Question ${number}: Duplicate options found.`);
    }

    if (!["A", "B", "C", "D"].includes(q.correct_answer)) {
        throw new Error(`Question ${number}: Invalid correct answer.`);
    }

    if (
        !["easy", "medium", "hard"].includes(q.difficulty)
    ) {
        throw new Error(`Question ${number}: Invalid difficulty.`);
    }

    if (!validateExplanation(q.explanation)) {
        throw new Error(
            `Question ${number}: Explanation has no valid transcript quote.`
        );
    }
}

async function generateQuizBank() {
    const config = getArguments();

    const validDurations = [
        "45days",
        "1month",
        "3months",
        "6months"
    ];

    const weekNumber = Number(config.week || 1);

    if (
        !config.domain ||
        !validDurations.includes(config.duration) ||
        !Number.isInteger(weekNumber) ||
        weekNumber < 1
    ) {
        console.log(
            'Usage: node scripts/generate-quiz-bank.js --domain "AI" --duration 1month --week 1'
        );
        return;
    }

    const transcriptPath = path.join(
        __dirname,
        "../seeds/transcript.txt"
    );

    if (!fs.existsSync(transcriptPath)) {
        console.log("Transcript file not found.");
        return;
    }

    const transcript = fs.readFileSync(
        transcriptPath,
        "utf8"
    );

    if (!transcript.trim()) {
        console.log("Transcript file is empty.");
        return;
    }

    console.log("\nPreparing AI Quiz Generator...");
    console.log("Domain:", config.domain);
    console.log("Duration:", config.duration);
    console.log("Week:", weekNumber);

    try {
        const prompt = buildQuizPrompt({
            domain: config.domain,
            duration: config.duration,
            weekNumber,
            transcript
        });

        console.log("\nSending prompt to Gemini AI...");

        const response = await ask(prompt);

        console.log("Gemini response received.");

        const questions = parseAIResponse(response);

        if (!Array.isArray(questions) || questions.length !== 30) {
            throw new Error(
                `Expected 30 questions, received ${
                    Array.isArray(questions) ? questions.length : "invalid data"
                }.`
            );
        }

        console.log("\nValidating generated questions...");

        questions.forEach((question, index) => {
            validateQuestion(
                question,
                index,
                config,
                weekNumber
            );
        });

        console.log("All 30 questions passed basic validation.");

        saveQuizBank({
            questions,
            domain: config.domain,
            duration: config.duration,
            weekNumber
        });

        console.log("\nAI QUIZ GENERATION SUCCESSFUL!");
        console.log("Total questions:", questions.length);

    } catch (error) {
        console.error("\nQuiz generation failed:");
        console.error(error.message);
    }
}

generateQuizBank();
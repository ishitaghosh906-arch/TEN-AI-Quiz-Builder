require("dotenv").config();

const express = require("express");
const path = require("path");
const fs = require("fs");

const { ask } = require("./utils/gemini");
const { buildQuizPrompt } = require("./utils/quizPrompt");
const { saveQuizBank } = require("./utils/quizWriter");
const { checkEvidence } = require("./utils/transcript");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Health Check
app.get("/api/health", (req, res) => {
    res.json({
        status: "OK",
        message: "AI Quiz Builder server is running."
    });
});

// Validate Gemini Quiz
function validateQuiz(questions, transcript) {

    if (!Array.isArray(questions) || questions.length !== 30) {
        throw new Error("Gemini must generate exactly 30 questions.");
    }

    const difficultyCount = {
        easy: 0,
        medium: 0,
        hard: 0
    };

    const answerCount = {
        A: 0,
        B: 0,
        C: 0,
        D: 0
    };

    const seenQuestions = new Set();

    questions.forEach((q, index) => {

        if (!q.question_text || typeof q.question_text !== "string") {
            throw new Error(`Question ${index + 1} has invalid text.`);
        }

        const normalizedQuestion = q.question_text.toLowerCase().trim();

        if (seenQuestions.has(normalizedQuestion)) {
            throw new Error(`Duplicate question found at ${index + 1}.`);
        }

        seenQuestions.add(normalizedQuestion);

        if (!q.options || !["A", "B", "C", "D"].every(
            letter => typeof q.options[letter] === "string" &&
                q.options[letter].trim()
        )) {
            throw new Error(`Question ${index + 1} has invalid options.`);
        }

        if (!["A", "B", "C", "D"].includes(q.correct_answer)) {
            throw new Error(`Question ${index + 1} has invalid answer.`);
        }

        if (!["easy", "medium", "hard"].includes(q.difficulty)) {
            throw new Error(`Question ${index + 1} has invalid difficulty.`);
        }

        if (!q.explanation || typeof q.explanation !== "string") {
            throw new Error(`Question ${index + 1} has no explanation.`);
        }

        // Check transcript evidence
        const quotes = q.explanation.match(/"([^"]+)"/g) || [];

        const validEvidence = quotes.some(quote => {
            return checkEvidence(
                quote.slice(1, -1),
                transcript
            );
        });

        if (!validEvidence) {
            throw new Error(
                `Question ${index + 1} has unsupported transcript evidence.`
            );
        }

        difficultyCount[q.difficulty]++;
        answerCount[q.correct_answer]++;
    });

    // Difficulty distribution
    if (
        difficultyCount.easy !== 10 ||
        difficultyCount.medium !== 10 ||
        difficultyCount.hard !== 10
    ) {
        throw new Error("Difficulty distribution is incorrect.");
    }

    // Answer distribution
    if (
        answerCount.A !== 8 ||
        answerCount.B !== 8 ||
        answerCount.C !== 7 ||
        answerCount.D !== 7
    ) {
        throw new Error("Answer distribution is incorrect.");
    }

    return true;
}

// Generate Quiz Using Gemini API
app.post("/api/generate", async (req, res) => {

    const duration = req.body.duration;

    const allowedDurations = ["1month", "45days", "6months"];

    if (!allowedDurations.includes(duration)) {
        return res.status(400).json({
            error: "Please select a valid duration."
        });
    }

    if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
            error: "Gemini API key is missing."
        });
    }

    try {

        console.log("\nGenerating quiz using Gemini API...");

        // Read transcript
        const transcriptPath = path.join(
            __dirname,
            "seeds",
            "transcript.txt"
        );

        if (!fs.existsSync(transcriptPath)) {
            throw new Error("Transcript file not found.");
        }

        const transcript = fs.readFileSync(
            transcriptPath,
            "utf8"
        );

        if (!transcript.trim()) {
            throw new Error("Transcript file is empty.");
        }

        // Build AI prompt
        const prompt = buildQuizPrompt({
            domain: "AI",
            duration,
            weekNumber: 1,
            transcript
        });

        // Retry generation if validation fails
        let questions = null;
        let lastError = null;

        for (let attempt = 1; attempt <= 2; attempt++) {

            try {

                console.log(`Quiz generation attempt ${attempt}/2`);

                // Actual Gemini API call
                const responseText = await ask(prompt);

                questions = JSON.parse(responseText);

                validateQuiz(questions, transcript);

                lastError = null;
                break;

            } catch (error) {

                lastError = error;

                console.error(
                    "Generation/validation error:",
                    error.message
                );
            }
        }

        if (lastError) {
            throw lastError;
        }

        // Save Gemini-generated quiz
        saveQuizBank({
            questions,
            domain: "AI",
            duration,
            weekNumber: 1
        });

        console.log("Gemini successfully generated 30 questions.");

        return res.json({
            success: true,
            source: "Gemini API",
            questions
        });

    } catch (error) {

        console.error("Gemini generation failed:", error.message);

        // Backup quiz if Gemini fails
        const backupPath = path.join(
            __dirname,
            "seeds",
            "quizQuestions",
            "ai",
            `${duration}-week-1.json`
        );

        if (fs.existsSync(backupPath)) {

            try {

                const backup = JSON.parse(
                    fs.readFileSync(backupPath, "utf8")
                );

                if (Array.isArray(backup) && backup.length === 30) {

                    console.log("Loading backup quiz.");

                    return res.json({
                        success: true,
                        source: "Backup JSON",
                        questions: backup
                    });
                }

            } catch (backupError) {
                console.error("Backup error:", backupError.message);
            }
        }

        return res.status(500).json({
            error: "Gemini Quiz Generation failed: " + error.message
        });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`AI Quiz Builder running at http://localhost:${PORT}`);
});
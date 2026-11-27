const fs = require("fs");
const path = require("path");
const { checkEvidence } = require("../utils/transcript");

const VALID_DURATIONS = ["45days", "1month", "3months", "6months"];
const VALID_DIFFICULTIES = ["easy", "medium", "hard"];
const VALID_ANSWERS = ["A", "B", "C", "D"];

const EXPECTED_ANSWERS = {
    A: 8,
    B: 8,
    C: 7,
    D: 7
};

const EXPECTED_DIFFICULTIES = {
    easy: 10,
    medium: 10,
    hard: 10
};

let totalErrors = 0;

function normalize(text) {
    return text
        .toLowerCase()
        .replace(/[’‘]/g, "'")
        .replace(/[“”]/g, '"')
        .replace(/\s+/g, " ")
        .trim();
}

function extractEvidenceQuote(explanation) {
    const matches = [
        ...explanation.matchAll(/"([^"]{10,})"/g)
    ];

    return matches.map(match => match[1]);
}

function validateQuestion(question, index, fileName) {
    const number = index + 1;
    let errors = 0;

    function error(message) {
        console.log(`  FAIL: Question ${number}: ${message}`);
        errors++;
    }

    if (!question || typeof question !== "object" || Array.isArray(question)) {
        error("Invalid question object.");
        return errors;
    }

    if (typeof question.domain !== "string" || !question.domain.trim()) {
        error("Missing domain.");
    }

    if (!VALID_DURATIONS.includes(question.duration_type)) {
        error("Invalid duration_type.");
    }

    if (!Number.isInteger(question.week_number) || question.week_number < 1) {
        error("Invalid week_number.");
    }

    if (
        typeof question.question_text !== "string" ||
        !question.question_text.trim()
    ) {
        error("Missing question_text.");
    }

    if (
        !question.options ||
        typeof question.options !== "object" ||
        Array.isArray(question.options)
    ) {
        error("Invalid options object.");
    } else {
        const keys = Object.keys(question.options).sort();

        if (JSON.stringify(keys) !== JSON.stringify(["A", "B", "C", "D"])) {
            error("Options must contain exactly A, B, C and D.");
        } else {
            const values = Object.values(question.options);

            if (
                !values.every(
                    option => typeof option === "string" && option.trim()
                )
            ) {
                error("Options must not be empty.");
            } else {
                const uniqueOptions = new Set(
                    values.map(option => normalize(option))
                );

                if (uniqueOptions.size !== 4) {
                    error("Duplicate options found.");
                }
            }
        }
    }

    if (!VALID_ANSWERS.includes(question.correct_answer)) {
        error("Invalid correct_answer.");
    }

    if (
        typeof question.explanation !== "string" ||
        !question.explanation.trim()
    ) {
        error("Missing explanation.");
    } else {
        const quotes = extractEvidenceQuote(question.explanation);

        if (quotes.length === 0) {
            error("No transcript evidence quote found in explanation.");
        } else if (!quotes.some(quote => checkEvidence(quote))) {
            error("Evidence quote does not match the transcript.");
        }
    }

    if (!VALID_DIFFICULTIES.includes(question.difficulty)) {
        error("Invalid difficulty.");
    }

    return errors;
}

function checkFile(filePath) {
    console.log("\nChecking:", filePath);

    let questions;

    try {
        questions = JSON.parse(fs.readFileSync(filePath, "utf8"));
    } catch (error) {
        console.log("FAIL: Invalid JSON file.");
        totalErrors++;
        return;
    }

    if (!Array.isArray(questions)) {
        console.log("FAIL: Quiz bank must be a JSON array.");
        totalErrors++;
        return;
    }

    let fileErrors = 0;

    if (questions.length !== 30) {
        console.log(`FAIL: Expected 30 questions, found ${questions.length}.`);
        fileErrors++;
    }

    const answerCounts = { A: 0, B: 0, C: 0, D: 0 };
    const difficultyCounts = { easy: 0, medium: 0, hard: 0 };

    const seenQuestions = new Set();

    questions.forEach((question, index) => {
        fileErrors += validateQuestion(question, index, filePath);

        if (!question || typeof question !== "object") {
            return;
        }

        if (VALID_ANSWERS.includes(question.correct_answer)) {
            answerCounts[question.correct_answer]++;
        }

        if (VALID_DIFFICULTIES.includes(question.difficulty)) {
            difficultyCounts[question.difficulty]++;
        }

        if (typeof question.question_text === "string") {
            const normalized = normalize(question.question_text);

            if (seenQuestions.has(normalized)) {
                console.log(`  FAIL: Question ${index + 1}: Duplicate question.`);
                fileErrors++;
            } else {
                seenQuestions.add(normalized);
            }
        }

        if (index > 0) {
            const first = questions[0];

            if (
                question.domain !== first.domain ||
                question.duration_type !== first.duration_type ||
                question.week_number !== first.week_number
            ) {
                console.log(
                    `  FAIL: Question ${index + 1}: Inconsistent quiz metadata.`
                );
                fileErrors++;
            }
        }
    });

    console.log("\nAnswer Distribution:");
    console.log(answerCounts);

    for (const answer of VALID_ANSWERS) {
        if (answerCounts[answer] !== EXPECTED_ANSWERS[answer]) {
            console.log(`FAIL: Answer ${answer} count should be ${EXPECTED_ANSWERS[answer]}.`);
            fileErrors++;
        }
    }

    console.log("\nDifficulty Distribution:");
    console.log(difficultyCounts);

    for (const difficulty of VALID_DIFFICULTIES) {
        if (difficultyCounts[difficulty] !== EXPECTED_DIFFICULTIES[difficulty]) {
            console.log(
                `FAIL: ${difficulty} count should be ${EXPECTED_DIFFICULTIES[difficulty]}.`
            );
            fileErrors++;
        }
    }

    if (fileErrors === 0) {
        console.log("\nPASS: All checks successful!");
    } else {
        console.log(`\nFAIL: ${fileErrors} problem(s) found.`);
    }

    totalErrors += fileErrors;
}

function findJsonFiles(targetPath) {
    if (!fs.existsSync(targetPath)) {
        throw new Error("The given file or folder does not exist.");
    }

    const stats = fs.statSync(targetPath);

    if (stats.isFile()) {
        return targetPath.endsWith(".json") ? [targetPath] : [];
    }

    let files = [];

    for (const item of fs.readdirSync(targetPath)) {
        const fullPath = path.join(targetPath, item);

        if (fs.statSync(fullPath).isDirectory()) {
            files = files.concat(findJsonFiles(fullPath));
        } else if (item.endsWith(".json")) {
            files.push(fullPath);
        }
    }

    return files;
}

function main() {
    const target = process.argv[2] ||
        path.join(__dirname, "../seeds/quizQuestions");

    try {
        const files = findJsonFiles(path.resolve(target));

        if (files.length === 0) {
            console.log("No JSON files found.");
            return;
        }

        for (const file of files) {
            checkFile(file);
        }

        console.log("\n================================");
        console.log("TOTAL FILES CHECKED:", files.length);
        console.log("TOTAL ERRORS:", totalErrors);

        if (totalErrors === 0) {
            console.log("ALL QUIZ FILES PASSED!");
        } else {
            console.log("SOME QUIZ FILES FAILED.");
            process.exitCode = 1;
        }
    } catch (error) {
        console.error("Checker Error:", error.message);
        process.exitCode = 1;
    }
}

main();
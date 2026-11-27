const fs = require("fs");
const path = require("path");

function saveQuizBank({ questions, domain, duration, weekNumber }) {

    if (!Array.isArray(questions) || questions.length !== 30) {
        throw new Error("Quiz bank must contain exactly 30 questions.");
    }

    const domainFolder = domain
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const outputDir = path.join(
        __dirname,
        "../seeds/quizQuestions",
        domainFolder
    );

    fs.mkdirSync(outputDir, { recursive: true });

    const outputFile = path.join(
        outputDir,
        `${duration}-week-${weekNumber}.json`
    );

    fs.writeFileSync(
        outputFile,
        JSON.stringify(questions, null, 2),
        "utf8"
    );

    console.log("\nQuiz Bank Saved Successfully!");
    console.log("File:", outputFile);
    console.log("Total Questions:", questions.length);
}

module.exports = { saveQuizBank };
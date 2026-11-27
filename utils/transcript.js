const fs = require("fs");
const path = require("path");

const transcriptPath = path.join(__dirname, "../seeds/transcript.txt");

function normalize(text) {
    return text
        .toLowerCase()
        .replace(/[’‘]/g, "'")
        .replace(/[“”]/g, '"')
        .replace(/\s+/g, " ")
        .trim();
}

function checkEvidence(quote) {
    if (!fs.existsSync(transcriptPath)) {
        throw new Error("Transcript file not found.");
    }

    if (typeof quote !== "string" || !quote.trim()) {
        return false;
    }

    const transcript = fs.readFileSync(transcriptPath, "utf8");

    return normalize(transcript).includes(normalize(quote));
}

module.exports = { checkEvidence };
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

function checkEvidence(quote, transcriptText) {
    if (typeof quote !== "string" || !quote.trim()) {
        return false;
    }

    let transcript = transcriptText;

    // Use the local transcript file if no text is provided
    if (typeof transcript !== "string") {
        if (!fs.existsSync(transcriptPath)) {
            throw new Error("Transcript file not found.");
        }

        transcript = fs.readFileSync(transcriptPath, "utf8");
    }

    if (!transcript.trim()) {
        return false;
    }

    return normalize(transcript).includes(normalize(quote));
}

module.exports = { checkEvidence };
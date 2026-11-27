const test = require("node:test");
const assert = require("node:assert");
const path = require("path");
const { execFileSync } = require("child_process");

const generatorPath = path.join(
    __dirname,
    "../scripts/generate-quiz-bank.js"
);

test("Generator should reject invalid duration", () => {
    const output = execFileSync(
        process.execPath,
        [
            generatorPath,
            "--domain",
            "AI",
            "--duration",
            "invalid",
            "--week",
            "1"
        ],
        { encoding: "utf8" }
    );

    assert.match(output, /Usage:/);
});

test("Generator should reject missing domain", () => {
    const output = execFileSync(
        process.execPath,
        [
            generatorPath,
            "--duration",
            "6months",
            "--week",
            "1"
        ],
        { encoding: "utf8" }
    );

    assert.match(output, /Usage:/);
});
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const os = require("os");
const { spawnSync } = require("child_process");

const checkerPath = path.join(
    __dirname,
    "../scripts/check-quiz-bank.js"
);

const sourcePath = path.join(
    __dirname,
    "../seeds/quizQuestions/ai/6months-week-1.json"
);

assert.ok(
    fs.existsSync(sourcePath),
    "Generated quiz bank file not found."
);

const originalQuestions = JSON.parse(
    fs.readFileSync(sourcePath, "utf8")
);

function runChecker(questions) {
    const tempDir = fs.mkdtempSync(
        path.join(os.tmpdir(), "quiz-test-")
    );

    try {
        fs.writeFileSync(
            path.join(tempDir, "test.json"),
            JSON.stringify(questions, null, 2)
        );

        const result = spawnSync(
            process.execPath,
            [checkerPath, tempDir],
            { encoding: "utf8" }
        );

        return {
            output: result.stdout + result.stderr,
            status: result.status
        };

    } finally {
        fs.rmSync(tempDir, {
            recursive: true,
            force: true
        });
    }
}

test("Valid quiz bank should PASS", () => {
    const result = runChecker(originalQuestions);

    assert.strictEqual(result.status, 0);
    assert.match(result.output, /ALL QUIZ FILES PASSED!/);
});

test("Duplicate options should FAIL", () => {
    const questions = structuredClone(originalQuestions);

    questions[0].options.B = questions[0].options.A;

    const result = runChecker(questions);

    assert.notStrictEqual(result.status, 0);
    assert.match(result.output, /Duplicate options found/);
});

test("Less than 30 questions should FAIL", () => {
    const questions = originalQuestions.slice(0, 20);

    const result = runChecker(questions);

    assert.notStrictEqual(result.status, 0);
    assert.match(result.output, /Expected 30 questions/);
});

test("Invalid answer should FAIL", () => {
    const questions = structuredClone(originalQuestions);

    questions[0].correct_answer = "E";

    const result = runChecker(questions);

    assert.notStrictEqual(result.status, 0);
    assert.match(result.output, /Invalid correct_answer/);
});

test("Missing explanation should FAIL", () => {
    const questions = structuredClone(originalQuestions);

    delete questions[0].explanation;

    const result = runChecker(questions);

    assert.notStrictEqual(result.status, 0);
    assert.match(result.output, /Missing explanation/);
});

test("Invalid difficulty should FAIL", () => {
    const questions = structuredClone(originalQuestions);

    questions[0].difficulty = "very-hard";

    const result = runChecker(questions);

    assert.notStrictEqual(result.status, 0);
    assert.match(result.output, /Invalid difficulty/);
});

test("Invalid evidence quote should FAIL", () => {
    const questions = structuredClone(originalQuestions);

    questions[0].explanation =
        'This is incorrect evidence: "This sentence does not exist in the transcript."';

    const result = runChecker(questions);

    assert.notStrictEqual(result.status, 0);
   assert.match(result.output,/Evidence quote does not match the transcript/);
});
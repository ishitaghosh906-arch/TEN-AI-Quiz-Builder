const { saveQuizBank } = require("../utils/quizWriter");

const evidence = "A machine is said to have artificial intelligence if it can interpret data, potentially learn from the data, and use that knowledge to adapt and achieve specific goals.";

const questions = [];

for (let i = 1; i <= 30; i++) {
    const answer = ["A", "B", "C", "D"][(i - 1) % 4];

    questions.push({
        domain: "AI",
        duration_type: "1month",
        week_number: 1,
        question_text: `TEST QUESTION ${i}: Which concept is described in the transcript?`,
        option_a: "Artificial Intelligence",
        option_b: "Computer Hardware",
        option_c: "Database Management",
        option_d: "Web Development",
        correct_answer:  answer,
        explanation: "This is a structural test question based on the supplied transcript.",
        difficulty: ["easy", "medium", "hard"][(i - 1) % 3],
        evidence_quote: evidence
    });
}

saveQuizBank({
    questions,
    domain: "AI",
    weekNumber: 1
});
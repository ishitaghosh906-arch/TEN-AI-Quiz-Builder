const quizForm = document.getElementById("quizForm");
const generateBtn = document.getElementById("generateBtn");
const loading = document.getElementById("loading");
const errorMessage = document.getElementById("errorMessage");

const resultsSection = document.getElementById("resultsSection");
const quizResults = document.getElementById("quizResults");
const questionCount = document.getElementById("questionCount");
const downloadBtn = document.getElementById("downloadBtn");

let generatedQuestions = [];
let submitted = false;

// Show Error
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove("hidden");
}

// Generate Quiz
quizForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    errorMessage.classList.add("hidden");
    resultsSection.classList.add("hidden");

    const duration = document.getElementById("duration").value;

    if (!duration) {
        showError("Please select a duration.");
        return;
    }

    generateBtn.disabled = true;
    loading.classList.remove("hidden");
    generateBtn.textContent = "Generating...";

    try {

        const response = await fetch("/api/generate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ duration })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Quiz generation failed.");
        }

        if (
            !Array.isArray(data.questions) ||
            data.questions.length !== 30
        ) {
            throw new Error("Invalid quiz response received.");
        }

        generatedQuestions = data.questions;
        submitted = false;

        displayQuestions(generatedQuestions);

        resultsSection.classList.remove("hidden");

        resultsSection.scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {

        showError(error.message || "Something went wrong.");

    } finally {

        generateBtn.disabled = false;
        generateBtn.innerHTML = 'Generate Quiz <span>→</span>';
        loading.classList.add("hidden");

    }
});


// Display Interactive Questions
function displayQuestions(questions) {

    quizResults.replaceChildren();

    questionCount.textContent =
        `${questions.length} questions generated successfully.`;

    questions.forEach((question, index) => {

        const card = document.createElement("article");
        card.className = "quiz-card";

        const difficulty = document.createElement("span");
        difficulty.className = "difficulty";
        difficulty.textContent = question.difficulty;

        const heading = document.createElement("h3");
        heading.textContent =
            `${index + 1}. ${question.question_text}`;

        const optionsList = document.createElement("div");
        optionsList.className = "quiz-options";

        ["A", "B", "C", "D"].forEach(letter => {

            const label = document.createElement("label");
            label.className = "quiz-option";

            const radio = document.createElement("input");
            radio.type = "radio";
            radio.name = `question-${index}`;
            radio.value = letter;

            const text = document.createElement("span");
            text.textContent =
                `${letter}. ${question.options[letter]}`;

            label.append(radio, text);
            optionsList.appendChild(label);

        });

        const feedback = document.createElement("div");
        feedback.className = "question-feedback hidden";

        card.append(
            difficulty,
            heading,
            optionsList,
            feedback
        );

        quizResults.appendChild(card);

    });


    // Submit Answers Button
    const submitBtn = document.createElement("button");

    submitBtn.type = "button";
    submitBtn.textContent = "Submit Answers";
    submitBtn.className = "generate-btn";
    submitBtn.id = "submitAnswersBtn";

    submitBtn.addEventListener("click", submitQuiz);

    quizResults.appendChild(submitBtn);


    // Score Result
    const scoreResult = document.createElement("div");

    scoreResult.id = "scoreResult";
    scoreResult.className = "score-result hidden";

    quizResults.appendChild(scoreResult);

}


// Calculate Score
function submitQuiz() {

    if (submitted) return;

    let score = 0;
    let attempted = 0;

    const cards = document.querySelectorAll(".quiz-card");

    cards.forEach((card, index) => {

        const selected = card.querySelector(
            `input[name="question-${index}"]:checked`
        );

        const question = generatedQuestions[index];

        const feedback = card.querySelector(".question-feedback");

        const options = card.querySelectorAll(".quiz-option");

        if (selected) {

            attempted++;

            if (selected.value === question.correct_answer) {
                score++;
            }

        }

        // Highlight Correct and Incorrect Answers
        options.forEach(option => {

            const radio = option.querySelector("input");

            radio.disabled = true;

            if (radio.value === question.correct_answer) {

                option.classList.add("correct-answer");

            } else if (
                selected && radio.value === selected.value
            ) {

                option.classList.add("incorrect-answer");

            }

        });


        // Show Feedback
        feedback.classList.remove("hidden");

        const isCorrect =
            selected &&
            selected.value === question.correct_answer;

        feedback.textContent = selected
            ? (isCorrect ? "Correct Answer!" : "Incorrect Answer!")
            : "Not Attempted";

        const explanation = document.createElement("p");

        explanation.textContent =
            `Correct Answer: ${question.correct_answer}. ${question.explanation}`;

        feedback.appendChild(explanation);

    });


    submitted = true;

    const incorrect = attempted - score;
    const unattempted = generatedQuestions.length - attempted;

    const percentage =
        ((score / generatedQuestions.length) * 100).toFixed(2);


    // Display Final Result
    const scoreResult = document.getElementById("scoreResult");

    scoreResult.classList.remove("hidden");

    scoreResult.innerHTML = `
        <h2>Your Quiz Result</h2>
        <h1>${score} / ${generatedQuestions.length}</h1>
        <h3>${percentage}% Score</h3>
        <p>Correct Answers: ${score}</p>
        <p>Incorrect Answers: ${incorrect}</p>
        <p>Unattempted: ${unattempted}</p>
    `;


    document.getElementById("submitAnswersBtn").disabled = true;

    scoreResult.scrollIntoView({
        behavior: "smooth"
    });

}


// Download Quiz JSON
downloadBtn.addEventListener("click", () => {

    if (!generatedQuestions.length) return;

    const jsonData = JSON.stringify(
        generatedQuestions,
        null,
        2
    );

    const blob = new Blob([jsonData], {
        type: "application/json"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "ai-quiz-bank.json";

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);

});
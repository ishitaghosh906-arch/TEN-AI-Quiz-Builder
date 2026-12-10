function buildQuizPrompt({ domain, duration, weekNumber, transcript }) {

    return `
You are an expert educational MCQ quiz generator.

Generate exactly 30 unique multiple-choice questions.

PROJECT DETAILS:
Domain: ${domain}
Week: ${weekNumber}

IMPORTANT:
The selected project duration (${duration}) is only used for project categorization.
It must NOT change the quiz content, question difficulty, question count, or generation logic.
Generate the quiz using exactly the same rules for every duration.

SOURCE:
Use ONLY the transcript below.
Do not use outside information.

TRANSCRIPT:
"""
${transcript}
"""

QUESTION REQUIREMENTS:

1. Generate exactly 30 questions.
2. Every question must be based on the transcript.
3. Use simple, clear English.
4. Each question must have four distinct options: A, B, C, D.
5. Only one option must be correct.
6. Do not use "All of the above".
7. Do not use "None of the above".
8. Avoid duplicate questions.

DIFFICULTY:
- Exactly 10 easy questions.
- Exactly 10 medium questions.
- Exactly 10 hard questions.

ANSWER DISTRIBUTION:
- Exactly 8 answers A.
- Exactly 8 answers B.
- Exactly 7 answers C.
- Exactly 7 answers D.

EXPLANATIONS:
1. Explain why the correct answer is right.
2. Include one exact supporting sentence from the transcript.
3. Put the exact quote inside double quotation marks.
4. Do not modify the quoted sentence.
5. Keep explanations concise.

REQUIRED VALUES:

Every question must contain:

- domain: "${domain}"
- duration_type: "${duration}"
- week_number: ${weekNumber}
- question_text: string
- options: object containing A, B, C, D
- correct_answer: A, B, C, or D
- explanation: string
- difficulty: easy, medium, or hard

FINAL INSTRUCTIONS:

Return exactly 30 questions as a JSON array.

Return ONLY valid JSON.
Do not include Markdown.
Do not include explanations outside the JSON array.
Do not leave the JSON incomplete.

Keep each explanation short to avoid unnecessary output.
`;
}

module.exports = { buildQuizPrompt };
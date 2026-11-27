function buildQuizPrompt({ domain, duration, weekNumber, transcript }) {
    return `
You are an expert educational quiz generator.

Your task is to generate exactly 30 high-quality MCQs
based ONLY on the supplied video transcript.

PROJECT DETAILS:
Domain: ${domain}
Duration: ${duration}
Week Number: ${weekNumber}

VIDEO TRANSCRIPT:
"""
${transcript}
"""

QUESTION RULES:

1. Generate exactly 30 unique questions.
2. Every question must be answerable using the transcript.
3. Do not introduce outside information.
4. Use clear and simple English.
5. Each question must have exactly four options: A, B, C, D.
6. Only one option must be correct.
7. All four options must be distinct.
8. Wrong options must be believable and relevant.
9. Do not use "All of the above".
10. Do not use "None of the above".
11. Avoid trick questions.

ANSWER RULES:

12. correct_answer must be A, B, C, or D.
13. The correct answer must be factually supported by the transcript.
14. Never change a correct answer just to balance the answer distribution.

EXPLANATION AND EVIDENCE RULES:

15. Every explanation must explain why the correct answer is right.
16. Every explanation must include an exact supporting quote from the transcript.
17. Put the exact transcript quote inside double quotation marks.
18. Do not paraphrase or modify the quoted sentence.
19. Keep the explanation concise.

DIFFICULTY DISTRIBUTION:

20. Exactly 10 easy questions.
21. Exactly 10 medium questions.
22. Exactly 10 hard questions.

ANSWER DISTRIBUTION:

23. Exactly 8 questions with answer A.
24. Exactly 8 questions with answer B.
25. Exactly 7 questions with answer C.
26. Exactly 7 questions with answer D.
27. Randomize the positions of correct answers.

FINAL VALIDATION:

28. Check all 30 questions before returning the result.
29. Ensure there are no duplicate questions.
30. Ensure all options are distinct.
31. Ensure every explanation contains an exact transcript quote.
32. Ensure the correct answer matches the actual correct option.

IMPORTANT:
Return ONLY a valid JSON array.
Do not include Markdown.
Do not include additional text.

REQUIRED JSON FORMAT:

[
  {
    "domain": "${domain}",
    "duration_type": "${duration}",
    "week_number": ${weekNumber},
    "question_text": "Question text",
    "options": {
      "A": "Option A",
      "B": "Option B",
      "C": "Option C",
      "D": "Option D"
    },
    "correct_answer": "A",
    "explanation": "The answer is correct because the transcript states: \\"exact transcript sentence\\".",
    "difficulty": "easy"
  }
]
`;
}

module.exports = { buildQuizPrompt };
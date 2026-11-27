# TEN AI Quiz Builder

An AI-powered quiz generation tool that generates multiple-choice questions (MCQs) from video transcripts and validates the generated quiz bank.

## Features

- Generates 30 MCQ questions per quiz.
- Uses Google Gemini API for question generation.
- Includes question difficulty levels: Easy, Medium, and Hard.
- Adds transcript-based evidence to questions.
- Validates question structure and answer distribution.
- Detects exact duplicate questions.
- Includes automated tests using Node.js test runner.

## Tech Stack

- Node.js
- JavaScript
- Google Gemini API
- dotenv

## Project Structure

```text
TEN-AI-Quiz-Builder/
│
├── scripts/
│   ├── generate-quiz-bank.js
│   ├── check-quiz-bank.js
│   ├── test-gemini.js
│   └── test-quiz-writer.js
│
├── seeds/
│   ├── domainTasks.seed.js
│   └── quizQuestions/
│       └── ai/
│           └── 6months-week-1.json
│
├── tests/
│   ├── integration.test.js
│   └── quiz-checker.test.js
│
├── utils/
│   ├── gemini.js
│   ├── quizPrompt.js
│   ├── quizWriter.js
│   └── transcript.js
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Installation

Clone the repository:

```bash
git clone https://github.com/ishitaghosh906-arch/TEN-AI-Quiz-Builder.git
```

Go to the project directory:

```bash
cd TEN-AI-Quiz-Builder
```

Install dependencies:

```bash
npm install
```

## Environment Setup

Create a `.env` file in the project root and add your Gemini API key:

```env
GEMINI_API_KEY=your_api_key_here
```

Never upload your actual API key to GitHub.

## Generate Quiz Questions

Place the required transcript in:

```text
seeds/transcript.txt
```

Run the quiz generator with the required arguments:

```bash
node scripts/generate-quiz-bank.js --domain ai --duration 6months --week 1
```

Generated quiz files are saved inside:

```text
seeds/quizQuestions/
```

## Validate Quiz Bank

Run the checker:

```bash
node scripts/check-quiz-bank.js seeds/quizQuestions/ai/6months-week-1.json
```

## Run Tests

Execute the automated test suite:

```bash
npm test
```

## Current Project Status

- Quiz generation script implemented.
- Quiz validation script implemented.
- Transcript evidence checking implemented.
- Automated tests added and passing.
- Further improvements and integration checks are ongoing.

## Author

Developed as part of the TEN internship project.

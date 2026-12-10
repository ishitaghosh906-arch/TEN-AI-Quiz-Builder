# TEN AI Quiz Builder

An AI-powered quiz generation tool that generates multiple-choice questions (MCQs) using video transcripts and validates the generated quiz bank.

## 🌐 Live Demo

**Try the live application here:**

https://ten-ai-quiz-builder.onrender.com/

## ✨ Features

- Generates 30 MCQ questions per quiz.
- Uses Google Gemini API for AI-powered question generation.
- Includes Easy, Medium, and Hard difficulty levels.
- Adds transcript-based evidence to questions.
- Validates question structure and answer distribution.
- Detects exact duplicate questions.
- Includes automated tests using the Node.js test runner.
- Provides a web interface to generate quizzes.
- Built with a responsive frontend for different screen sizes.

## 🛠️ Tech Stack

- Node.js
- Express.js
- JavaScript
- Google Gemini API
- HTML
- CSS
- dotenv

## 📁 Project Structure

```text
TEN-AI-Quiz-Builder/
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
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
├── server.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 🚀 Installation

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

## 🔑 Environment Setup

Create a `.env` file in the project root and add your Gemini API key:

```env
GEMINI_API_KEY=your_api_key_here
```

**Important:** Never upload your actual API key to GitHub.

## ▶️ Run the Application Locally

Start the Express server:

```bash
npm start
```

Open your browser and visit:

```text
http://localhost:3000
```

## 🧠 Generate Quiz Questions Using CLI

Place the required transcript in:

```text
seeds/transcript.txt
```

Run the quiz generator:

```bash
node scripts/generate-quiz-bank.js --domain ai --duration 6months --week 1
```

Generated quiz files are saved inside:

```text
seeds/quizQuestions/
```

## ✅ Validate Quiz Bank

Run the checker:

```bash
node scripts/check-quiz-bank.js seeds/quizQuestions/ai/6months-week-1.json
```

## 🧪 Run Tests

Execute the automated test suite:

```bash
npm test
```

## ☁️ Deployment

The application is deployed using **Render** and connected to the GitHub repository.

**Live Application:**  
https://ten-ai-quiz-builder.onrender.com/

## 📌 Current Project Status

- Quiz generation script implemented.
- Google Gemini API integration implemented.
- Quiz validation script implemented.
- Transcript evidence checking implemented.
- Automated tests added and passing.
- Express server implemented.
- Web interface developed.
- Application successfully deployed on Render.

## 👩‍💻 Author

Developed as part of the TEN Internship Project.

**GitHub:**  
https://github.com/ishitaghosh906-arch

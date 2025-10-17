# Quizlet App — Auth, Scores, Admin, Leaderboards

This project is a simple quiz app with a Node/Express backend, AWS DynamoDB storage, an AWS Lambda grader, and a vanilla HTML/JS frontend. It now supports user login/logout, score history, per-quiz leaderboards, and admin quiz management.

## Components
- backend/: Express API (auth, quizzes, scores, admin)
- frontend/: Static site (login/register, take quiz, history, leaderboard, admin)
- lambda/: evaluateQuiz.js grades submissions against correct answers in DynamoDB
- scripts/: seeding scripts (quiz seed)

## Environment
- AWS credentials required where backend/scripts run (Lambda uses its IAM role)
- Region defaults to ap-south-1

Backend env vars:
- PORT — default 3000
- AWS_REGION — default ap-south-1
- QUIZ_TABLE — default QuizTable
- USERS_TABLE — default UsersTable
- SCORES_TABLE — default ScoresTable
- SCORES_EMAIL_INDEX — default ScoresByEmailIdx
- SCORES_QUIZ_SCORE_INDEX — default ScoresByQuizScoreIdx
- EVAL_LAMBDA — default evaluateQuizFunction
- JWT_SECRET — set a strong secret in production

Frontend config:
- frontend/index.html sets API_BASE. For local dev, use http://localhost:3000

## DynamoDB Schema

### QuizTable (QUIZ_TABLE)
- PK: quiz_id (String)
- Attributes: title (String), description (String), questions (List)
  - Question object: { id: String, question: String, options: [String], correct_answer: String }

### UsersTable (USERS_TABLE)
- PK: email (String)
- Attributes: name (String), passwordHash (String), role (String: user|admin), created_at (Number)

### ScoresTable (SCORES_TABLE)
- PK: quiz_id (String)
- SK: ts (Number, epoch ms)
- Attributes: email (String), score (Number), total (Number), details (List)
- GSI1 (SCORES_EMAIL_INDEX default ScoresByEmailIdx):
  - PK: email (String)
  - SK: ts (Number)
- GSI2 (SCORES_QUIZ_SCORE_INDEX default ScoresByQuizScoreIdx):
  - PK: quiz_id (String)
  - SK: score (Number)
  - Query with ScanIndexForward=false to get highest scores first

IAM needs read/write for all three tables and query on both GSIs. Lambda needs read on QuizTable.

## Install & Run (Local)
1. Backend
   - cd backend
   - npm install
   - Ensure DynamoDB tables and GSIs above exist
   - Export env vars as needed
   - npm start
2. Seed a sample quiz
   - cd scripts
   - node seed_quiz.js (uses QUIZ_TABLE)
3. Frontend
   - Update frontend/index.html API_BASE to http://localhost:3000
   - Serve frontend/ statically (e.g. python3 -m http.server in that folder) and open in browser

## Using the App
- Register or login from the top card in the UI.
- Start a quiz from the list; submit answers to record a score.
- View your attempts via “My History”.
- View a quiz leaderboard via the button next to the quiz.
- Admins can create/update/delete quizzes in the Admin panel.

Admin role setup:
- Register a normal user, then in UsersTable update the role attribute to admin for that user.

## API Summary
- Auth
  - POST /auth/register { name, email, password } → { user, token }
  - POST /auth/login { email, password } → { user, token }
  - GET /auth/me (Bearer) → { user }
- Quizzes
  - GET /quizzes → list
  - GET /quiz/:id → quiz details
  - POST /submit (Bearer) { quiz_id, answers } → { score, total, details }
- Scores
  - GET /history (Bearer) → user’s attempts
  - GET /leaderboard/:quiz_id → leaderboard
- Admin (Bearer admin)
  - POST /quiz body: full quiz object → { ok: true }
  - PUT /quiz/:id body: full quiz object → { ok: true }
  - DELETE /quiz/:id → { ok: true }


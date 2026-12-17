# Cardiovascular Quiz

A simple, offline-friendly quiz website for GitHub Pages.

## Features
- One multiple-choice question at a time with immediate feedback and explanations.
- Tracks correct and incorrect answers without double-counting when you revisit a question.
- Question-number navigator: unanswered questions are neutral, correct answers turn green, and incorrect answers turn red.
- Final score, restart, shuffle, and retry-missed-questions options.
- Optional **Exemplify Quiz Expansion Pack**: open the animated card pack to mix 58 additional Examplify questions throughout the 154 core questions.
- Examplify questions carry a `✦ EXEMPLIFY` marker on the question card.

## Publish on GitHub Pages
1. Create a GitHub repository.
2. Upload every file in this folder to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, then select `main` and `/ (root)`.
5. Save and open the published URL once GitHub Pages finishes deploying.

No build tools, server, or external libraries are required.

## Files
- `index.html` — page structure
- `style.css` — styling and pack animation
- `questions.js` — 154 core questions
- `expansion.js` — 58 optional Examplify questions and explanations
- `app.js` — quiz logic and navigation

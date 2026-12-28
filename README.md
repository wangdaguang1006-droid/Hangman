# Hangman — CSX4107 Assignment

A React + Vite Hangman game built from the instructor's Hangman.jsx starter.

## Run locally

Requirements: Node.js 22 LTS or newer and npm.

```bash
npm ci
npm run dev
```

Open the Local URL printed in the terminal. Run `npm test` for the game-rule tests,
`npm run build` to create the production build in dist, or `npm run preview` to
preview that build.

## Deployment to GitHub Pages

1. Create a new GitHub repository called **hangman**, public, without a README.
2. Open the terminal in this project directory, then run these commands
   (replace YOUR_USERNAME with your real GitHub account username):

```bash
git init
git add .
git commit -m "Complete Hangman assignment"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/hangman.git
git push -u origin main
```

3. In your GitHub repository, open Settings → Pages.
4. Under Build and deployment, select **GitHub Actions** as Source.
5. Open the Actions tab and run the workflow **Deploy Hangman to GitHub Pages**
   if the first deployment has not started or did not succeed. Wait until it succeeds.
6. Open the deployment link shown in the Actions run, normally
   `https://YOUR_USERNAME.github.io/hangman/`.

HashRouter makes the login and game URLs work within the repository's Pages path.
The ZIP contains only source, tests, documentation, configuration and lockfile,
not node_modules or the generated dist directory.

## Game rules

- Login with a non-empty username; logout clears only the session.
- Each round generates a 5–8-letter English word via random-words and requests
  its definition from Free Dictionary API. If unavailable, retry or play without
  a hint.
- Enter one letter or a complete word and press its Guess button (or Enter).
- A valid guess counts as one attempt. Duplicate single letters, invalid
  characters and empty guesses do not count. Repeated characters are all revealed.
- Six incorrect guesses cause a loss; revealing the complete word or guessing
  it correctly causes a win. Guesses are disabled after the result.
- Score = max(0, base − 2 × total attempts − 5 × wrong attempts), where base is
  100 for a win and 30 for a loss.
- Finished rounds are stored in localStorage; scores survive refresh and logout
  on the same browser. Play Again clears the round but preserves scores.

## Main files

- src/Hangman.jsx: starter canvas, dictionary fetch, and game screen
- src/PlayerContext.jsx: username/session, login and logout
- src/App.jsx: guarded routes and login form
- src/game.js: guessing and scoring logic
- src/style.css: simple gray assignment-style design
- .github/workflows/deploy.yml: GitHub Pages build and deploy

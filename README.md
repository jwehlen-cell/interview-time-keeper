# Interview Time Keeper

A simple, tablet-friendly interview timer that tracks total time and per-question time spent.

## Features

- Total countdown timer with start/pause/reset
- Set total time and number of questions (1–10)
- Start/stop tracking time spent per question
- Suggested time remaining per question based on remaining total time
- Works offline as a static web page

## Quick start

Open `index.html` directly in a browser, or run a static server for the best experience.

```zsh
python3 -m http.server 5173
```

Then visit `http://localhost:5173`.

## Tests

```zsh
npm test
```

## AWS S3 static site deployment (simple)

1. Create an S3 bucket (name must be globally unique).
2. Enable **Static website hosting** in the bucket properties.
3. Upload `index.html`, `styles.css`, and the `src/` folder.
4. Make the bucket objects public or attach a CloudFront distribution if you need private access.
5. Use the provided S3 website endpoint to access the app.

If you want HTTPS and a custom domain, place CloudFront in front of the bucket and use an ACM certificate.

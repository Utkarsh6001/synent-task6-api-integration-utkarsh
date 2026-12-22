# GitHub Lookup

A lightweight frontend app built for Task 6 of the Synent Technologies Web Development Internship. Enter any GitHub username to pull their public profile details and the 6 most recently pushed repositories directly from the GitHub REST API.

## What it does
- Fetches live profile stats (avatar, bio, repos, followers, following) and recent repos using `fetch()`
- Shows a loading spinner while the request is in flight
- Handles common edge cases: missing usernames (404), API rate limits (403), and offline/network errors
- Cancels older requests with `AbortController` if you search again quickly
- Renders everything via DOM methods instead of `innerHTML`

## Files
- `index.html` – markup and layout structure
- `style.css` – dark responsive styling and loading/error states
- `app.js` – API calls, error handling, and DOM rendering

## Running it locally
1. Clone or download this repo.
2. Open the folder in VS Code and launch `index.html` with Live Server (or just open `index.html` in a browser).

## Author
Utkarsh Kaushal
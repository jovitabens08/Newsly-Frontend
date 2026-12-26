# Newsly Frontend

React (.jsx) + plain CSS frontend for the Newsly backend.

## Run

1. Start the backend (port 3001):  `cd Newsly && npm install && npx nodemon index.js`
2. Start the frontend:             `npm install && npm run dev`  → http://localhost:5173

Vite proxies `/api/*` to `http://localhost:3001`, because the backend sends no CORS headers.
For production, set `VITE_API_URL` in `.env` to your backend URL (and add `cors` to the backend).

## Pages
| Route | Access | Backend |
|---|---|---|
| /articles | public | GET /articles |
| /articles/:id | public | GET /articles/:id, POST /history/:id |
| /search?q= | public | GET /articles/search |
| /login, /register | public | POST /login, POST /register |
| /bookmarks | login | GET/POST/DELETE /bookmarks |
| /history | login | GET /history |

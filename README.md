# Assignment 2 - Songs API (Express 5, MVC)

- **Full name:** Dinmukhammed Dauletkhan
- **Group:** SE-2538
- **Student ID:** 254477 (last digit **7**)
- **Variant:** 7 - Songs, `/api/songs`, filter by `artist`

## Install and run

Requires Node.js 22 or newer.

```bash
npm install     # installs Express 5
npm start       # node src/server.js, port from PORT or 3000
npm run dev     # node --watch, restarts on file changes
```

## Endpoints

| Method | Path | Middleware | Success | Errors |
|---|---|---|---|---|
| GET | `/` | - | 200 (API info) | - |
| GET | `/api/songs` | - | 200 (optional `?artist=`) | - |
| GET | `/api/songs/:id` | - | 200 | 404 |
| POST | `/api/songs` | validation | 201 + Location | 400 |
| PUT | `/api/songs/:id` | validation (all fields) | 200 | 400, 404 |
| PATCH | `/api/songs/:id` | validation (fields sent) | 200 | 400, 404 |
| DELETE | `/api/songs/:id` | - | 204 | 404 |

An unsupported method on a known path returns 405 with an `Allow` header; an unknown path returns 404.
Song fields: `title` (required), `artist` (required), `genre`, `durationSec` (integer > 0).

## Architecture

Every request first passes through the request ID middleware, the logger and `express.json()`. The router in `src/routes/` then matches the method and path and runs the route's middleware (for example validation). The controller in `src/controllers/` reads `req`, calls the model and sends the JSON response with the right status code. The model in `src/models/` reads and writes `data/songs.json` with `fs/promises` and holds the validation rules. If nothing matches, the not-found middleware answers 404, and any thrown error ends up in the error handler, which is registered last.

## What Express replaced

1. Reading the body from the stream and calling `JSON.parse` by hand: now `express.json()`.
2. Parsing `req.url` with `new URL()` and matching method + path: now `express.Router()` and `router.route()`.
3. Extracting the `:id` from the path manually: now `req.params.id`.
4. Parsing the query string: now `req.query`.
5. `res.writeHead()` + `JSON.stringify()` + `res.end()`: now `res.status().json()`.
6. A big try/catch around every request: Express 5 passes errors from async handlers to the error-handling middleware.

## AI usage statement

AI tools were used only as an assistant. I used an AI assistant to review my project against the assignment requirements, to find and fix errors in my code, and to help word this README. The project structure, the implementation and the design decisions are my own, and I tested the API myself.

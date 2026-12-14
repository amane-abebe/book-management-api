# Book Management API

## 1. About the Project
A small community library in Addis Ababa manages its book information by hand. This REST API lets other programs retrieve, search, add, update and delete books over HTTP.

## 2. Features
- List all books or find one by id
- Filter books by genre (case-insensitive)
- Add, replace, partially update and delete books
- Input validation with JSON error messages
- Health check

## 3. Technologies Used
JavaScript (ES Modules), Node.js 22.9+, Express, npm, `node:fs/promises`, `node:path`.

## 4. How to Run
```bash
npm ci
npm start
```
`npm run dev` restarts on file changes. `npm run demo` (in a second terminal) calls every route.

The `.env` file is optional. To change the port, copy `.env.example` to `.env` and edit `PORT`. The default is 3000.

## 5. API Routes
| Method | Endpoint | Purpose | Request body | Success |
|---|---|---|---|---|
| GET | `/health` | Check the server | none | 200 |
| GET | `/books` | List all books | none | 200 |
| GET | `/books?genre=Fiction` | Filter by genre | none | 200 |
| GET | `/books/:id` | Get one book | none | 200 |
| POST | `/books` | Create a book | title, author, genre | 201 + `Location` |
| PUT | `/books/:id` | Replace a book's fields | title, author, genre | 200 |
| PATCH | `/books/:id` | Update some fields | at least one of the three | 200 |
| DELETE | `/books/:id` | Delete a book | none | 204, empty |

## 6. Example Requests and Responses
**POST /books**
```json
{ "title": "Things Fall Apart", "author": "Chinua Achebe", "genre": "Fiction" }
```
201, `Location: /books/4`
```json
{ "id": 4, "title": "Things Fall Apart", "author": "Chinua Achebe", "genre": "Fiction" }
```

**PUT /books/4**
```json
{ "title": "No Longer at Ease", "author": "Chinua Achebe", "genre": "Fiction" }
```
200
```json
{ "id": 4, "title": "No Longer at Ease", "author": "Chinua Achebe", "genre": "Fiction" }
```

**PATCH /books/4**
```json
{ "genre": "Classic" }
```
200
```json
{ "id": 4, "title": "No Longer at Ease", "author": "Chinua Achebe", "genre": "Classic" }
```

**DELETE /books/4** returns 204 with no body.

**400 example:** `GET /books/abc`
```json
{ "error": "Book id must be a positive integer" }
```

**404 example:** `GET /books/4` after deleting it
```json
{ "error": "Book not found" }
```

## 7. Week 3 Concepts Demonstrated
- **Node.js vs browser JavaScript:** `books.js` reads the file system and `config.js` reads `process.env`. Browser code can do neither, and Node has no DOM.
- **Async file operations and the event loop:** `loadBooks()` uses `await readFile()`. The read happens without blocking the event loop, and `server.js` awaits it before listening.
- **ES Modules:** named `import`/`export` with `.js` extensions connect `server.js`, `app.js`, `books.js` and `config.js`.
- **Environment configuration:** `config.js` converts and validates `process.env.PORT`. The npm scripts load `.env` only if it exists.
- **npm and package.json:** `package.json` sets `"type": "module"`, the scripts and the Express dependency. `package-lock.json` pins versions.
- **Built-in modules:** `node:fs/promises` reads the seed file and `node:path` with `import.meta.dirname` builds its path.
- **Express middleware and routing:** `app.js` uses `express.json()`, `app.param('id')`, route handlers, a 404 handler and an error handler.
- **Resource-based design:** `/books` is the collection and `/books/:id` is one book. The HTTP method says what to do.

## 8. Limitations
`books.json` is read once at startup and never written to. Changes live only in an in-memory array, so they are lost when the server restarts. A database or file writes would be needed to keep them.

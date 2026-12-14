import express from 'express';
import { getBooks, getBook, addBook, updateBook, deleteBook } from './books.js';

const app = express();
const FIELDS = ['title', 'author', 'genre'];

app.use(express.json());

function sendError(res, status, message) {
  return res.status(status).json({ error: message });
}

// Returns { fields } with trimmed values, or { error } with a message
function validateBody(body, { partial }) {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { error: 'Request body must be a JSON object' };
  }

  const keys = Object.keys(body);
  const unknown = keys.filter((key) => !FIELDS.includes(key));
  if (unknown.length > 0) {
    return { error: `Unsupported field(s): ${unknown.join(', ')}` };
  }

  if (partial && keys.length === 0) {
    return { error: 'Provide at least one of: title, author, genre' };
  }

  const required = partial ? keys : FIELDS;
  const fields = {};
  for (const key of required) {
    if (typeof body[key] !== 'string' || body[key].trim() === '') {
      return { error: `${key} must be a non-empty string` };
    }
    fields[key] = body[key].trim();
  }
  return { fields };
}

// Runs for every route that has :id
app.param('id', (req, res, next, value) => {
  const id = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(id) || id < 1) {
    return sendError(res, 400, 'Book id must be a positive integer');
  }
  req.bookId = id;
  next();
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/books', (req, res) => {
  const { genre } = req.query;
  if (genre !== undefined && (typeof genre !== 'string' || genre.trim() === '')) {
    return sendError(res, 400, 'genre filter must be a single non-empty value');
  }
  res.json(getBooks(genre?.trim()));
});

app.post('/books', (req, res) => {
  const { fields, error } = validateBody(req.body, { partial: false });
  if (error) return sendError(res, 400, error);

  const book = addBook(fields);
  res.status(201).location(`/books/${book.id}`).json(book);
});

app.get('/books/:id', (req, res) => {
  const book = getBook(req.bookId);
  if (!book) return sendError(res, 404, 'Book not found');
  res.json(book);
});

function handleUpdate({ partial }) {
  return (req, res) => {
    if (!getBook(req.bookId)) return sendError(res, 404, 'Book not found');

    const { fields, error } = validateBody(req.body, { partial });
    if (error) return sendError(res, 400, error);

    res.json(updateBook(req.bookId, fields));
  };
}

app.put('/books/:id', handleUpdate({ partial: false }));
app.patch('/books/:id', handleUpdate({ partial: true }));

app.delete('/books/:id', (req, res) => {
  if (!deleteBook(req.bookId)) return sendError(res, 404, 'Book not found');
  res.status(204).end();
});

app.use((req, res) => {
  sendError(res, 404, 'Route not found');
});

// Error middleware: never send stack traces to clients
app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return sendError(res, 400, 'Malformed JSON in request body');
  }
  if (error.status >= 400 && error.status < 500) {
    return sendError(res, error.status, 'Invalid request');
  }
  console.error(error);
  sendError(res, 500, 'Internal server error');
});

export { app };

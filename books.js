import { readFile } from 'node:fs/promises';
import path from 'node:path';

// Resolve books.json from this module's folder, not the terminal's working directory
const dataPath = path.join(import.meta.dirname, 'books.json');

let books = [];
let nextId = 1;

export async function loadBooks() {
  let text;
  try {
    text = await readFile(dataPath, 'utf8');
  } catch (error) {
    throw new Error(`Could not read seed file at ${dataPath}: ${error.message}`);
  }

  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new Error(`Seed file books.json contains invalid JSON: ${error.message}`);
  }

  const isText = (value) => typeof value === 'string' && value.trim() !== '';
  const isBook = (book) =>
    Number.isSafeInteger(book?.id) && book.id > 0 &&
    isText(book.title) && isText(book.author) && isText(book.genre);

  if (!Array.isArray(data) || !data.every(isBook) ||
      new Set(data.map((book) => book.id)).size !== data.length) {
    throw new Error('Seed file books.json must be an array of valid books with unique ids.');
  }

  books = data;
  nextId = Math.max(0, ...books.map((book) => book.id)) + 1;
}

export function getBooks(genre) {
  if (genre === undefined) return books;
  const wanted = genre.toLowerCase();
  return books.filter((book) => book.genre.toLowerCase() === wanted);
}

export function getBook(id) {
  return books.find((book) => book.id === id);
}

export function addBook(fields) {
  const book = { id: nextId++, ...fields };
  books.push(book);
  return book;
}

// Used by both PUT (all fields) and PATCH (some fields)
export function updateBook(id, fields) {
  const book = getBook(id);
  if (book) Object.assign(book, fields);
  return book;
}

export function deleteBook(id) {
  const index = books.findIndex((book) => book.id === id);
  if (index === -1) return false;
  books.splice(index, 1);
  return true;
}

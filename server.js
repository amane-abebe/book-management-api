import { app } from './app.js';
import { loadBooks } from './books.js';
import { port } from './config.js';

try {
  await loadBooks();
} catch (error) {
  console.error(`Startup error: ${error.message}`);
  process.exit(1);
}

app.listen(port, (error) => {
  if (error) {
    console.error(`Startup error: ${error.message}`);
    process.exit(1);
  }
  console.log(`Book Management API running at http://localhost:${port}`);
});

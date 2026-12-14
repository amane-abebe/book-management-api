// Start the server first (npm start), then run: npm run demo
const base = `http://localhost:${process.env.PORT ?? 3000}`;

async function call(method, url, body) {
  const res = await fetch(base + url, {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  const text = await res.text(); // a 204 response has no body
  const location = res.headers.get('location');
  console.log(`\n${method} ${url} -> ${res.status}${location ? ` (Location: ${location})` : ''}`);
  if (text) console.log(text);
  return text ? JSON.parse(text) : null;
}

await call('GET', '/health');
await call('GET', '/books');
await call('GET', '/books?genre=fiction');
await call('GET', '/books/1');

const book = await call('POST', '/books', {
  title: 'Things Fall Apart', author: 'Chinua Achebe', genre: 'Fiction',
});
const url = `/books/${book.id}`;

await call('GET', url);
await call('PUT', url, { title: 'No Longer at Ease', author: 'Chinua Achebe', genre: 'Fiction' });
await call('PATCH', url, { genre: 'Classic' });
await call('DELETE', url);
await call('GET', url); // 404: it was deleted

await call('POST', '/books', { title: '   ' }); // 400: invalid body
await call('POST', '/books', '{ bad json'); // 400: malformed JSON
await call('GET', '/books/abc'); // 400: invalid id
await call('GET', '/books?genre='); // 400: empty filter
await call('GET', '/nothing'); // 404: unknown route

const rawPort = process.env.PORT ?? '3000';
const port = Number(rawPort);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error(`Invalid PORT "${rawPort}". Use a whole number from 1 to 65535.`);
  process.exit(1);
}

export { port };

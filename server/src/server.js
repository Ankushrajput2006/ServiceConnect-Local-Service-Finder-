require('dotenv').config();
const app = require('./app');
const connectDatabase = require('./config/db');

const port = Number(process.env.PORT) || 5000;

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24) {
    throw new Error('JWT_SECRET must be configured and at least 24 characters long.');
  }
  await connectDatabase();
  app.listen(port, () => console.log(`ServiceConnect API listening on http://localhost:${port}`));
}

start().catch((error) => {
  console.error('Unable to start ServiceConnect API:', error.message);
  process.exitCode = 1;
});

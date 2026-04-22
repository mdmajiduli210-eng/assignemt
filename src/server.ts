import pool from './app/DB';
import app from './app';
import config from './app/config';

async function main() {
  try {
    // Attempt to connect to the database
    const client = await pool.connect();
    console.log('Connected to PostgreSQL database');
    client.release();

    app.listen(config.port, () => {
      console.log(`App is listening on port ${config.port}`);
    });
  } catch (err) {
    console.error('Failed to connect to the database', err);
  }
}

main();

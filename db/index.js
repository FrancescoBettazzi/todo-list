const { Pool } = require('pg');

const isProduction = process.env.NODE_ENV === 'production';
const connectionString = process.env.DATABASE_URL;

const pool = new Pool({
  connectionString: isProduction ? connectionString : undefined,
  user: isProduction ? undefined : 'francesco',        // Il tuo utente pgAdmin (solitamente 'postgres')
  host: isProduction ? undefined : 'localhost',
  database: isProduction ? undefined : 'todo_app',    // Il nome del DB creato prima
  password: isProduction ? undefined : 'francesco',// La tua password di pgAdmin
  port: isProduction ? undefined : 5432,
  // Configurazione SSL necessaria per Render
  ssl: isProduction ? { rejectUnauthorized: false } : false
});

module.exports = {
  query: (text, params) => pool.query(text, params),
};
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'audit_logs.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error al conectar con SQLite:', err.message);
  } else {
    console.log('Conectado a la base de datos de auditoría (SQLite).');
  }
});

// Crear tabla si no existe
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS evaluations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      user_id TEXT NOT NULL,
      filename TEXT NOT NULL,
      result TEXT NOT NULL,
      root_cause TEXT
    )
  `);
});

const insertEvaluation = (userId, filename, result, rootCause) => {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO evaluations (user_id, filename, result, root_cause) VALUES (?, ?, ?, ?)`,
      [userId, filename, result, rootCause || ''],
      function (err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
};

const getLogs = () => {
  return new Promise((resolve, reject) => {
    db.all(`SELECT * FROM evaluations ORDER BY timestamp DESC`, [], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

module.exports = {
  db,
  insertEvaluation,
  getLogs
};

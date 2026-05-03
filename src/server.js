const express = require("express");
const { Pool } = require("pg");

const app = express();
const port = Number(process.env.APP_PORT || 3000);

const pool = new Pool({
  host: process.env.APP_DB_HOST,
  port: Number(process.env.APP_DB_PORT || 5432),
  database: process.env.APP_DB_NAME,
  user: process.env.APP_DB_USER,
  password: process.env.APP_DB_PASSWORD,
});

app.use(express.json());

async function setupDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS visits (
      id SERIAL PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

app.get("/", async (_request, response) => {
  const result = await pool.query("SELECT NOW() AS database_time");

  response.json({
    message: "API connected to PostgreSQL.",
    databaseTime: result.rows[0].database_time,
  });
});

app.get("/visits", async (_request, response) => {
  const insertResult = await pool.query(
    "INSERT INTO visits DEFAULT VALUES RETURNING id, created_at"
  );
  const countResult = await pool.query("SELECT COUNT(*)::int AS total FROM visits");

  response.json({
    currentVisit: insertResult.rows[0],
    totalVisits: countResult.rows[0].total,
  });
});

app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

setupDatabase()
  .then(() => {
    app.listen(port, "0.0.0.0", () => {
      console.log(`API running on port ${port}`);
    });
  })
  .catch((error) => {
    console.error("Failed to initialize database", error);
    process.exit(1);
  });

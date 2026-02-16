import { Database } from "bun:sqlite";

const db = new Database("notify.sqlite", { create: true });

db.run(`
  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,         -- e.g., 'PROJECT_CREATED'
    payload TEXT,               -- JSON data about the event
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

export const EventModel = {
  create: (type: string, payload: string) =>
    db.prepare("INSERT INTO events (type, payload) VALUES (?, ?) RETURNING id")
      .get(type, payload) as { id: number },

  findAll: () => db.query("SELECT * FROM events ORDER BY created_at DESC").all()
};

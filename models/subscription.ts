import { Database } from "bun:sqlite";

const db = new Database("notify.sqlite");

db.run(`
  CREATE TABLE IF NOT EXISTS subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    event_type TEXT NOT NULL,   -- The 'type' they are watching
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )
`);

export const SubscriptionModel = {
  subscribe: (userId: number, eventType: string) =>
    db.prepare("INSERT INTO subscriptions (user_id, event_type) VALUES (?, ?)")
      .run(userId, eventType),

  findByType: (eventType: string) =>
    db.query("SELECT user_id FROM subscriptions WHERE event_type = ?").all(eventType) as { user_id: number }[],

  findMySubs: (userId: number) =>
    db.query("SELECT * FROM subscriptions WHERE user_id = ?").all(userId),

  unsubscribe: (id: string) =>
    db.prepare("DELETE FROM subscriptions WHERE id = ?").run(id)
};

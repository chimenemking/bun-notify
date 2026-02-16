
import { Database } from "bun:sqlite";

const db = new Database("notify.sqlite");

db.run(`
  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    message TEXT NOT NULL,
    is_read INTEGER DEFAULT 0,  -- 0 = false, 1 = true
    status TEXT DEFAULT 'sent', -- 'sent' or 'failed'
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )
`);

export const NotificationModel = {
  create: (userId: number, message: string) =>
    db.prepare("INSERT INTO notifications (user_id, message) VALUES (?, ?)")
      .run(userId, message),

  findForUser: (userId: number) =>
    db.query("SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC").all(userId),

  markAsRead: (id: string) =>
    db.prepare("UPDATE notifications SET is_read = 1 WHERE id = ?").run(id),

  retryFailed: () =>
    db.prepare("UPDATE notifications SET status = 'sent' WHERE status = 'failed'").run()
};

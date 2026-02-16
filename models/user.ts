import { Database } from "bun:sqlite";

const db = new Database("notify.sqlite", { create: true });

db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'user'
  )
`);

db.run(`CREATE TABLE IF NOT EXISTS denylist (token TEXT PRIMARY KEY)`);

export const UserModel = {
  create: (username: string, hash: string) => 
    db.prepare("INSERT INTO users (username, password_hash) VALUES (?, ?)").run(username, hash),

  findByUsername: (username: string) => 
    db.query("SELECT * FROM users WHERE username = ?").get(username) as any,

  findById: (id: string | number) =>
    db.query("SELECT id, username, role FROM users WHERE id = ?").get(id) as any,

  blockToken: (token: string) => 
    db.prepare("INSERT INTO denylist (token) VALUES (?)").run(token),

  isTokenBlocked: (token: string) => 
    db.query("SELECT * FROM denylist WHERE token = ?").get(token)
};

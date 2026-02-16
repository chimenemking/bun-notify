import { Database } from "bun:sqlite";

async function seed() {
  const db = new Database("notify.sqlite", { create: true });

  console.log("🔔 Seeding Project 3: Event Notification System...");

  // 1. ENSURE ALL TABLES EXIST (The "Work Path" Safety Net)
  db.run(`CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE, password_hash TEXT, role TEXT DEFAULT 'user')`);
  db.run(`CREATE TABLE IF NOT EXISTS denylist (token TEXT PRIMARY KEY)`);
  db.run(`CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT, payload TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`);
  db.run(`CREATE TABLE IF NOT EXISTS subscriptions (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, event_type TEXT)`);
  db.run(`CREATE TABLE IF NOT EXISTS notifications (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, message TEXT, is_read INTEGER DEFAULT 0, status TEXT DEFAULT 'sent')`);

  // 2. WIPE OLD DATA (Order: Children first to respect Foreign Keys)
  db.run("DELETE FROM notifications");
  db.run("DELETE FROM subscriptions");
  db.run("DELETE FROM events");
  db.run("DELETE FROM users");
  db.run("DELETE FROM denylist");
  console.log("sqlite> Database cleared.");

  // 3. CREATE USERS
  const pass = await Bun.password.hash("pass123");
  const user1 = db.prepare("INSERT INTO users (username, password_hash) VALUES (?, ?) RETURNING id").get("subscriber_bob", pass) as { id: number };
  const user2 = db.prepare("INSERT INTO users (username, password_hash) VALUES (?, ?) RETURNING id").get("subscriber_alice", pass) as { id: number };

  // 4. CREATE SUBSCRIPTIONS (The "Interest List")
  // Bob wants to know about 'TASK_COMPLETED'
  // Alice wants to know about 'SYSTEM_UPDATE'
  db.prepare("INSERT INTO subscriptions (user_id, event_type) VALUES (?, ?)").run(user1.id, "TASK_COMPLETED");
  db.prepare("INSERT INTO subscriptions (user_id, event_type) VALUES (?, ?)").run(user2.id, "SYSTEM_UPDATE");
  console.log("✅ Subscriptions created for Bob and Alice.");

  // 5. TRIGGER THE CHAIN REACTION (Manual Event Simulation)
  const eventType = "TASK_COMPLETED";
  console.log(`🚀 Publishing Event: ${eventType}...`);
  
  // A. Log the Event
  db.prepare("INSERT INTO events (type, payload) VALUES (?, ?)").run(eventType, JSON.stringify({ taskId: 500 }));

  // B. Fan-out (Find who cares and notify them)
  const subs = db.query("SELECT user_id FROM subscriptions WHERE event_type = ?").all(eventType) as { user_id: number }[];
  
  for (const sub of subs) {
    db.prepare("INSERT INTO notifications (user_id, message) VALUES (?, ?)")
      .run(sub.user_id, `Alert: ${eventType} has occurred!`);
  }

  console.log(`✅ Event Published. ${subs.length} Notifications sent.`);
  console.log("\n✨ System Ready. Bob should have 1 notification. Alice should have 0.");
}

seed().catch(console.error);

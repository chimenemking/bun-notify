import { test, expect, describe, beforeAll } from "bun:test";
import { Database } from "bun:sqlite";

describe("Project 3: Event Notification System", () => {
  let tokenA: string;
  let tokenB: string;
  let notificationId: number;

  const userA = { username: "publisher_joe", password: "password123" };
  const userB = { username: "subscriber_jane", password: "password123" };

  beforeAll(() => {
    const db = new Database("notify.sqlite");
    // FIX: Clear EVERY table to ensure a clean state
    db.run("DELETE FROM notifications");
    db.run("DELETE FROM subscriptions");
    db.run("DELETE FROM events");
    db.run("DELETE FROM users");
    db.run("DELETE FROM denylist");
    console.log("sqlite> Database fully reset for Project 3.");
  });

  test("1. Setup Users & Get Tokens", async () => {
    // User A
    await fetch("http://localhost:3000/api/auth/register", { method: "POST", body: JSON.stringify(userA) });
    const resA = await fetch("http://localhost:3000/api/auth/login", { method: "POST", body: JSON.stringify(userA) });
    tokenA = (await resA.json()).token;

    // User B
    await fetch("http://localhost:3000/api/auth/register", { method: "POST", body: JSON.stringify(userB) });
    const resB = await fetch("http://localhost:3000/api/auth/login", { method: "POST", body: JSON.stringify(userB) });
    tokenB = (await resB.json()).token;

    expect(tokenA).toBeDefined();
    expect(tokenB).toBeDefined();
  });

  test("2. User B Subscribes to 'GLOBAL_ALERT'", async () => {
    const res = await fetch("http://localhost:3000/api/subscriptions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${tokenB}`, "Content-Type": "application/json" },
      body: JSON.stringify({ event_type: "GLOBAL_ALERT" }),
    });
    expect(res.status).toBe(201);
  });

  test("3. User A Publishes 'GLOBAL_ALERT'", async () => {
    const res = await fetch("http://localhost:3000/api/events", {
      method: "POST",
      headers: { "Authorization": `Bearer ${tokenA}`, "Content-Type": "application/json" },
      body: JSON.stringify({ type: "GLOBAL_ALERT", payload: { msg: "Hello" } }),
    });
    const data = await res.json();
    expect(res.status).toBe(201);
    expect(data.recipients).toBeGreaterThan(0);
  });

  test("4. Verify User B Received Notification", async () => {
    const res = await fetch("http://localhost:3000/api/notifications", {
      headers: { "Authorization": `Bearer ${tokenB}` },
    });
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data[0].message).toContain("GLOBAL_ALERT");
    notificationId = data[0].id;
  });

  test("5. User B Marks Notification as Read", async () => {
    const res = await fetch(`http://localhost:3000/api/notifications/${notificationId}/read`, {
      method: "PUT",
      headers: { "Authorization": `Bearer ${tokenB}` },
    });
    expect(res.status).toBe(200);
  });
});

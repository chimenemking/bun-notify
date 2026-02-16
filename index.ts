import { handleRoutes } from "./routes";


console.log("🔔 Project 3: Event Notification Service Starting...");

Bun.serve({
  port: 3000,
  fetch: handleRoutes,
});

console.log("✅ Service listening on http://localhost:3000");

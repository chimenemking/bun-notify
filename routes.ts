// import { AuthController } from "./controllers/auth";
import { EventController } from "./controllers/event";
import { SubscriptionController } from "./controllers/subscription";
import { NotificationController } from "./controllers/notification";
import { authMiddleware } from "./middleware/auth";
import { OwnerGuard } from "./middleware/owner";
import { AuthController } from "./controllers/auth";

export const handleRoutes = async (req: Request): Promise<Response> => {
  const url = new URL(req.url);
  const path = url.pathname;
  const method = req.method;

  // --- 1. PUBLIC AUTH ---
  if (path === "/api/auth/register" && method === "POST") return AuthController.register(req);
  if (path === "/api/auth/login" && method === "POST") return AuthController.login(req);

  // --- 2. IDENTITY CHECK (Requires Token) ---
  const user = await authMiddleware(req);
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  // --- 3. EVENTS (Publish/List) ---
  if (path === "/api/events") {
    if (method === "POST") return EventController.publish(req);
    if (method === "GET") return EventController.listEvents();
  }

  // --- 4. SUBSCRIPTIONS (Manage My Interests) ---
  if (path === "/api/subscriptions") {
    if (method === "POST") return SubscriptionController.subscribe(req, user);
    if (method === "GET") return SubscriptionController.listMySubs(user);
  }
  
  if (path.startsWith("/api/subscriptions/") && method === "DELETE") {
    const subId = path.split("/").pop()!;
    // GUARD: Is this your subscription?
    const guard = await OwnerGuard.ownsSubscription(subId, user.id);
    if (guard.error) return Response.json({ error: guard.error }, { status: guard.status });
    
    return SubscriptionController.unsubscribe(subId);
  }

  // --- 5. NOTIFICATIONS (The User Inbox) ---
  if (path === "/api/notifications") {
    if (method === "GET") return NotificationController.getMyNotifications(user);
  }
  
  if (path === "/api/notifications/retry" && method === "POST") {
    return NotificationController.retryFailed();
  }

  // Mark as Read: /api/notifications/{id}/read
  const readMatch = path.match(/\/api\/notifications\/(\d+)\/read/);
  if (readMatch && method === "PUT") {
    const notifyId = readMatch[1];
    // GUARD: Is this your notification?
    const guard = await OwnerGuard.ownsNotification(notifyId, user.id);
    if (guard.error) return Response.json({ error: guard.error }, { status: guard.status });

    return NotificationController.markRead(notifyId);
  }

  return Response.json({ error: "Endpoint not found" }, { status: 404 });
};

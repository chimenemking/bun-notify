import { EventModel } from "../models/event";
import { SubscriptionModel } from "../models/subscription";
import { NotificationModel } from "../models/notification";

export const EventController = {
  async publish(req: Request) {
    const { type, payload } = await req.json();
    
    // 1. Store the event in history
    const event = EventModel.create(type, JSON.stringify(payload));

    // 2. CHAIN REACTION: Find everyone subscribed to this type
    const subscribers = SubscriptionModel.findByType(type);

    // 3. FAN-OUT: Create a notification for each subscriber
    for (const sub of subscribers) {
      const message = `New event: ${type}`;
      NotificationModel.create(sub.user_id, message);
    }

    return Response.json({ 
      message: "Event published and notifications dispatched", 
      eventId: event.id,
      recipients: subscribers.length 
    }, { status: 201 });
  },

  async listEvents() {
    return Response.json(EventModel.findAll());
  }
};

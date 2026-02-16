import { SubscriptionModel } from "../models/subscription";

export const SubscriptionController = {
  async subscribe(req: Request, user: any) {
    const { event_type } = await req.json();
    
    SubscriptionModel.subscribe(user.id, event_type);
    return Response.json({ message: `Subscribed to ${event_type}` }, { status: 201 });
  },

  async listMySubs(user: any) {
    return Response.json(SubscriptionModel.findMySubs(user.id));
  },

  async unsubscribe(id: string) {
    SubscriptionModel.unsubscribe(id);
    return Response.json({ message: "Unsubscribed successfully" });
  }
};

import { NotificationModel } from "../models/notification";

export const NotificationController = {
  async getMyNotifications(user: any) {
    return Response.json(NotificationModel.findForUser(user.id));
  },

  async markRead(id: string) {
    NotificationModel.markAsRead(id);
    return Response.json({ message: "Notification marked as read" });
  },

  async retryFailed() {
    // Pro logic: In 2026, we reset 'failed' statuses to 'sent' to trigger a re-poll
    NotificationModel.retryFailed();
    return Response.json({ message: "Retrying failed notifications..." });
  }
};

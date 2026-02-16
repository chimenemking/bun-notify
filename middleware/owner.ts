import { SubscriptionModel } from "../models/subscription";
import { NotificationModel } from "../models/notification";

export const OwnerGuard = {
  // 1. Check if the user owns the SUBSCRIPTION before deleting
  async ownsSubscription(subId: string, userId: number) {
    const subs = SubscriptionModel.findMySubs(userId);
    const subExists = subs.find(s => s.id === parseInt(subId));
    
    if (!subExists) {
      return { error: "Subscription not found or access denied", status: 403 };
    }
    return { success: true };
  },

  // 2. Check if the user owns the NOTIFICATION before marking as read
  async ownsNotification(notificationId: string, userId: number) {
    // In a pro Work Path, we fetch the specific notification to check user_id
    const notifications = NotificationModel.findForUser(userId);
    const ownsIt = notifications.find(n => n.id === parseInt(notificationId));

    if (!ownsIt) {
      return { error: "Forbidden: Not your notification", status: 403 };
    }
    return { success: true };
  }
};

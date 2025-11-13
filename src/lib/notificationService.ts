import { supabase } from './supabase';
import { Notification } from '@/types';

export interface CreateNotificationInput {
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export const notificationService = {
  /**
   * Create a new notification
   */
  async createNotification(input: CreateNotificationInput): Promise<Notification | null> {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .insert({
          user_id: input.userId,
          title: input.title,
          message: input.message,
          type: input.type,
          is_read: false,
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating notification:', error);
        return null;
      }

      return {
        id: data.id,
        userId: data.user_id,
        title: data.title,
        message: data.message,
        type: data.type,
        isRead: data.is_read,
        createdAt: data.created_at,
      };
    } catch (error) {
      console.error('Error creating notification:', error);
      return null;
    }
  },

  /**
   * Get all notifications for a user
   */
  async getUserNotifications(userId: string): Promise<Notification[]> {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching notifications:', error);
        return [];
      }

      return data.map(notification => ({
        id: notification.id,
        userId: notification.user_id,
        title: notification.title,
        message: notification.message,
        type: notification.type,
        isRead: notification.is_read,
        createdAt: notification.created_at,
      }));
    } catch (error) {
      console.error('Error fetching notifications:', error);
      return [];
    }
  },

  /**
   * Get unread notifications count
   */
  async getUnreadCount(userId: string): Promise<number> {
    try {
      const { count, error } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('is_read', false);

      if (error) {
        console.error('Error fetching unread count:', error);
        return 0;
      }

      return count || 0;
    } catch (error) {
      console.error('Error fetching unread count:', error);
      return 0;
    }
  },

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId);

      if (error) {
        console.error('Error marking notification as read:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      return false;
    }
  },

  /**
   * Mark all notifications as read for a user
   */
  async markAllAsRead(userId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', userId)
        .eq('is_read', false);

      if (error) {
        console.error('Error marking all notifications as read:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      return false;
    }
  },

  /**
   * Delete a notification
   */
  async deleteNotification(notificationId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('id', notificationId);

      if (error) {
        console.error('Error deleting notification:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error deleting notification:', error);
      return false;
    }
  },

  /**
   * Delete all notifications for a user
   */
  async deleteAllNotifications(userId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('user_id', userId);

      if (error) {
        console.error('Error deleting all notifications:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error deleting all notifications:', error);
      return false;
    }
  },

  /**
   * Send booking approval notification
   */
  async sendBookingApprovalNotification(
    userId: string,
    bookingDetails: {
      roomName: string;
      date: string;
      startTime: string;
      endTime: string;
    }
  ): Promise<void> {
    await this.createNotification({
      userId,
      title: 'Booking Approved! 🎉',
      message: `Your booking for ${bookingDetails.roomName} on ${bookingDetails.date} (${bookingDetails.startTime} - ${bookingDetails.endTime}) has been approved.`,
      type: 'success',
    });
  },

  /**
   * Send booking rejection notification
   */
  async sendBookingRejectionNotification(
    userId: string,
    bookingDetails: {
      roomName: string;
      date: string;
      startTime: string;
      endTime: string;
    }
  ): Promise<void> {
    await this.createNotification({
      userId,
      title: 'Booking Rejected',
      message: `Your booking for ${bookingDetails.roomName} on ${bookingDetails.date} (${bookingDetails.startTime} - ${bookingDetails.endTime}) has been rejected.`,
      type: 'error',
    });
  },

  /**
   * Send booking cancellation notification
   */
  async sendBookingCancellationNotification(
    userId: string,
    bookingDetails: {
      roomName: string;
      date: string;
      startTime: string;
      endTime: string;
    }
  ): Promise<void> {
    await this.createNotification({
      userId,
      title: 'Booking Cancelled',
      message: `Your booking for ${bookingDetails.roomName} on ${bookingDetails.date} (${bookingDetails.startTime} - ${bookingDetails.endTime}) has been cancelled.`,
      type: 'warning',
    });
  },

  /**
   * Subscribe to real-time notifications
   */
  subscribeToNotifications(
    userId: string,
    callback: (notification: Notification) => void
  ) {
    const subscription = supabase
      .channel('notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const notification: Notification = {
            id: payload.new.id,
            userId: payload.new.user_id,
            title: payload.new.title,
            message: payload.new.message,
            type: payload.new.type,
            isRead: payload.new.is_read,
            createdAt: payload.new.created_at,
          };
          callback(notification);
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  },
};

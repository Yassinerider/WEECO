import React, { createContext, useState, useCallback, useEffect, ReactNode, useMemo, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  requestNotificationPermissions,
  sendMatchNotification,
  sendBookingStatusNotification,
  sendPointsNotification,
  setBadgeCount,
} from '../services/notificationService';

const NOTIFICATIONS_STORAGE_KEY = '@weeco_notifications';

export type NotificationType = 'match' | 'booking_confirmed' | 'booking_cancelled' | 'booking_completed' | 'points' | 'message' | 'system';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, any>;
  read: boolean;
  createdAt: string;
}

interface NotificationContextType {
  notifications: AppNotification[];
  unreadCount: number;
  permissionGranted: boolean;
  addNotification: (notification: Omit<AppNotification, 'id' | 'read' | 'createdAt'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
  notifyMatch: (trainerName: string) => void;
  notifyBookingStatus: (locationName: string, status: 'confirmed' | 'cancelled' | 'completed') => void;
  notifyPoints: (amount: number, reason: string) => void;
}

export const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const notificationListener = useRef<Notifications.EventSubscription | null>(null);
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  // Load saved notifications
  useEffect(() => {
    AsyncStorage.getItem(NOTIFICATIONS_STORAGE_KEY).then((saved) => {
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setNotifications(parsed);
          }
        } catch {
          // ignore parse errors
        }
      }
    }).catch(() => {});
  }, []);

  // Persist notifications
  const persistNotifications = useCallback((notifs: AppNotification[]) => {
    // Keep only last 50 notifications
    const trimmed = notifs.slice(0, 50);
    AsyncStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(trimmed)).catch(() => {});
  }, []);

  // Request permissions on mount
  useEffect(() => {
    requestNotificationPermissions().then(setPermissionGranted);
  }, []);

  // Listen for received notifications
  useEffect(() => {
    if (Platform.OS === 'web') return;

    notificationListener.current = Notifications.addNotificationReceivedListener(() => {
      // Notification received in foreground - already handled by addNotification
    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener(() => {
      // User tapped a notification - could navigate here
    });

    return () => {
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(notificationListener.current);
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, []);

  const unreadCount = useMemo(() => notifications.filter(n => !n.read).length, [notifications]);

  // Update badge count when unread changes
  useEffect(() => {
    setBadgeCount(unreadCount);
  }, [unreadCount]);

  const addNotification = useCallback((notification: Omit<AppNotification, 'id' | 'read' | 'createdAt'>) => {
    const newNotif: AppNotification = {
      ...notification,
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications(prev => {
      const updated = [newNotif, ...prev];
      persistNotifications(updated);
      return updated;
    });
  }, [persistNotifications]);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => {
      const updated = prev.map(n => n.id === id ? { ...n, read: true } : n);
      persistNotifications(updated);
      return updated;
    });
  }, [persistNotifications]);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => {
      const updated = prev.map(n => ({ ...n, read: true }));
      persistNotifications(updated);
      return updated;
    });
  }, [persistNotifications]);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
    AsyncStorage.removeItem(NOTIFICATIONS_STORAGE_KEY).catch(() => {});
    setBadgeCount(0);
  }, []);

  const notifyMatch = useCallback((trainerName: string) => {
    addNotification({
      type: 'match',
      title: 'Nouveau Match !',
      body: `Vous avez matche avec ${trainerName}. Commencez la conversation !`,
      data: { trainerName },
    });
    if (permissionGranted) {
      sendMatchNotification(trainerName);
    }
  }, [addNotification, permissionGranted]);

  const notifyBookingStatus = useCallback((locationName: string, status: 'confirmed' | 'cancelled' | 'completed') => {
    const statusLabels: Record<string, { title: string; body: string; type: NotificationType }> = {
      confirmed: {
        title: 'Reservation confirmee',
        body: `Votre reservation pour "${locationName}" a ete confirmee.`,
        type: 'booking_confirmed',
      },
      cancelled: {
        title: 'Reservation annulee',
        body: `Votre reservation pour "${locationName}" a ete annulee.`,
        type: 'booking_cancelled',
      },
      completed: {
        title: 'Formation terminee',
        body: `Votre formation a "${locationName}" est terminee. Laissez un avis !`,
        type: 'booking_completed',
      },
    };
    const config = statusLabels[status];
    if (!config) return;

    addNotification({
      type: config.type,
      title: config.title,
      body: config.body,
      data: { locationName, status },
    });
    if (permissionGranted) {
      sendBookingStatusNotification(locationName, status);
    }
  }, [addNotification, permissionGranted]);

  const notifyPoints = useCallback((amount: number, reason: string) => {
    addNotification({
      type: 'points',
      title: 'Points gagnes !',
      body: `+${amount} point${amount > 1 ? 's' : ''} - ${reason}`,
      data: { amount, reason },
    });
    if (permissionGranted) {
      sendPointsNotification(amount, reason);
    }
  }, [addNotification, permissionGranted]);

  const value = useMemo(() => ({
    notifications,
    unreadCount,
    permissionGranted,
    addNotification,
    markAsRead,
    markAllAsRead,
    clearNotifications,
    notifyMatch,
    notifyBookingStatus,
    notifyPoints,
  }), [notifications, unreadCount, permissionGranted, addNotification, markAsRead, markAllAsRead, clearNotifications, notifyMatch, notifyBookingStatus, notifyPoints]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

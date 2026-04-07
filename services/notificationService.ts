import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure notification handler for foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === 'granted';
}

export async function sendLocalNotification(
  title: string,
  body: string,
  data?: Record<string, any>
): Promise<string | null> {
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: data || {},
        sound: 'default',
      },
      trigger: null, // immediate
    });
    return id;
  } catch {
    return null;
  }
}

export async function sendMatchNotification(trainerName: string): Promise<string | null> {
  return sendLocalNotification(
    'Nouveau Match !',
    `Vous avez matche avec ${trainerName}. Commencez la conversation !`,
    { type: 'match', trainerName }
  );
}

export async function sendBookingStatusNotification(
  locationName: string,
  status: 'confirmed' | 'cancelled' | 'completed'
): Promise<string | null> {
  const statusLabels: Record<string, { title: string; body: string }> = {
    confirmed: {
      title: 'Reservation confirmee',
      body: `Votre reservation pour "${locationName}" a ete confirmee.`,
    },
    cancelled: {
      title: 'Reservation annulee',
      body: `Votre reservation pour "${locationName}" a ete annulee.`,
    },
    completed: {
      title: 'Formation terminee',
      body: `Votre formation a "${locationName}" est terminee. Laissez un avis !`,
    },
  };

  const config = statusLabels[status];
  if (!config) return null;

  return sendLocalNotification(config.title, config.body, {
    type: 'booking_status',
    locationName,
    status,
  });
}

export async function sendPointsNotification(amount: number, reason: string): Promise<string | null> {
  return sendLocalNotification(
    'Points gagnes !',
    `+${amount} point${amount > 1 ? 's' : ''} - ${reason}`,
    { type: 'points', amount }
  );
}

export async function getBadgeCount(): Promise<number> {
  if (Platform.OS === 'web') return 0;
  try {
    return await Notifications.getBadgeCountAsync();
  } catch {
    return 0;
  }
}

export async function setBadgeCount(count: number): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.setBadgeCountAsync(count);
  } catch {
    // silent
  }
}

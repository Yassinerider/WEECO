import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  FlatList,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { theme } from '../constants/theme';
import { WeecoLabBanner } from '../components/ui/WeecoLabBanner';
import { GradientBackground } from '../components/layout/GradientBackground';
import { NeuCard } from '../components/ui/NeuCard';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useNotifications } from '../hooks/useNotifications';
import { AppNotification, NotificationType } from '../contexts/NotificationContext';

const NOTIFICATION_CONFIG: Record<NotificationType, { icon: string; iconFamily: 'ionicons' | 'material'; color: string; bgColor: string }> = {
  match: { icon: 'heart', iconFamily: 'ionicons', color: '#4CAF50', bgColor: '#DCF3DD' },
  booking_confirmed: { icon: 'checkmark-circle', iconFamily: 'ionicons', color: '#4CAF50', bgColor: '#DCF3DD' },
  booking_cancelled: { icon: 'close-circle', iconFamily: 'ionicons', color: '#EF4444', bgColor: '#FEE2E2' },
  booking_completed: { icon: 'flag', iconFamily: 'ionicons', color: '#3B82F6', bgColor: '#DBEAFE' },
  points: { icon: 'star', iconFamily: 'ionicons', color: '#F5A623', bgColor: '#FEF3C7' },
  message: { icon: 'chatbubble', iconFamily: 'ionicons', color: '#3B82F6', bgColor: '#DBEAFE' },
  system: { icon: 'information-circle', iconFamily: 'ionicons', color: '#8B5CF6', bgColor: '#EDE9FE' },
};

function formatTimeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHrs = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMin < 1) return 'A l\'instant';
  if (diffMin < 60) return `Il y a ${diffMin} min`;
  if (diffHrs < 24) return `Il y a ${diffHrs}h`;
  if (diffDays < 7) return `Il y a ${diffDays}j`;
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

function NotificationItem({
  notification,
  onPress,
  colors,
  isDark,
}: {
  notification: AppNotification;
  onPress: () => void;
  colors: any;
  isDark: boolean;
}) {
  const config = NOTIFICATION_CONFIG[notification.type] || NOTIFICATION_CONFIG.system;
  const darkBgColor = config.color + '18';

  return (
    <Pressable
      style={({ pressed }) => [
        styles.notifItem,
        {
          backgroundColor: notification.read
            ? 'transparent'
            : isDark ? 'rgba(76,175,80,0.06)' : 'rgba(76,175,80,0.04)',
          borderBottomColor: isDark ? colors.borderLight : 'rgba(180,190,204,0.2)',
        },
        pressed && { backgroundColor: isDark ? '#1A1F26' : 'rgba(200,210,222,0.3)' },
      ]}
      onPress={() => {
        if (Platform.OS !== 'web') Haptics.selectionAsync();
        onPress();
      }}
    >
      <View style={[styles.notifIconBg, { backgroundColor: isDark ? darkBgColor : config.bgColor }]}>
        <Ionicons name={config.icon as any} size={22} color={config.color} />
      </View>
      <View style={styles.notifContent}>
        <View style={styles.notifHeader}>
          <Text style={[styles.notifTitle, { color: colors.textPrimary }]} numberOfLines={1}>
            {notification.title}
          </Text>
          <Text style={[styles.notifTime, { color: colors.textTertiary }]}>
            {formatTimeAgo(notification.createdAt)}
          </Text>
        </View>
        <Text style={[styles.notifBody, { color: colors.textSecondary }]} numberOfLines={2}>
          {notification.body}
        </Text>
      </View>
      {!notification.read ? <View style={styles.unreadDot} /> : null}
    </Pressable>
  );
}

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { t } = useLanguage();
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearNotifications,
  } = useNotifications();

  const handleNotifPress = useCallback((notification: AppNotification) => {
    markAsRead(notification.id);
    // Navigate based on type
    if (notification.type === 'match') {
      router.push('/(tabs)/matches' as any);
    } else if (notification.type.startsWith('booking')) {
      router.push('/booking' as any);
    }
  }, [markAsRead, router]);

  const renderItem = useCallback(({ item }: { item: AppNotification }) => (
    <NotificationItem
      notification={item}
      onPress={() => handleNotifPress(item)}
      colors={colors}
      isDark={isDark}
    />
  ), [handleNotifPress, colors, isDark]);

  return (
    <GradientBackground>
      <SafeAreaView edges={['top']} style={styles.container}>
        <WeecoLabBanner />

        {/* Header */}
        <View style={[styles.header, { borderBottomColor: isDark ? colors.borderLight : 'rgba(180,190,204,0.3)' }]}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Notifications</Text>
            {unreadCount > 0 ? (
              <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
                {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
              </Text>
            ) : null}
          </View>
          <View style={styles.headerActions}>
            {unreadCount > 0 ? (
              <Pressable
                style={[styles.headerActionBtn, { backgroundColor: isDark ? '#1A2A1A' : '#DCF3DD' }]}
                onPress={() => {
                  if (Platform.OS !== 'web') Haptics.selectionAsync();
                  markAllAsRead();
                }}
              >
                <Ionicons name="checkmark-done" size={18} color="#4CAF50" />
              </Pressable>
            ) : null}
            <Pressable
              style={[styles.headerActionBtn, { backgroundColor: isDark ? colors.surfaceTinted : '#E8EDF3' }]}
              onPress={() => router.push('/notifications-settings' as any)}
            >
              <Ionicons name="settings-outline" size={18} color={colors.textSecondary} />
            </Pressable>
          </View>
        </View>

        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <NeuCard style={styles.emptyCard}>
                <View style={[styles.emptyIconBg, { backgroundColor: isDark ? '#1A2A1A' : '#DCF3DD' }]}>
                  <Ionicons name="notifications-outline" size={48} color="#4CAF50" />
                </View>
                <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                  Aucune notification
                </Text>
                <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                  Vos alertes de matches et reservations apparaitront ici
                </Text>
              </NeuCard>
            </View>
          }
        />

        {notifications.length > 0 ? (
          <View style={[styles.footer, { borderTopColor: isDark ? colors.borderLight : 'rgba(180,190,204,0.3)' }]}>
            <Pressable
              style={[styles.clearBtn, { backgroundColor: isDark ? 'rgba(239,68,68,0.1)' : 'rgba(239,68,68,0.06)' }]}
              onPress={() => {
                if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                clearNotifications();
              }}
            >
              <Ionicons name="trash-outline" size={16} color={theme.error} />
              <Text style={styles.clearBtnText}>Effacer tout</Text>
            </Pressable>
          </View>
        ) : null}
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 8,
  },
  backBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: '700' },
  headerSub: { fontSize: 12, marginTop: 2 },
  headerActions: { flexDirection: 'row', gap: 8 },
  headerActionBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: 1,
    gap: 14,
  },
  notifIconBg: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifContent: { flex: 1 },
  notifHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  notifTitle: { fontSize: 15, fontWeight: '700', flex: 1, marginRight: 8 },
  notifTime: { fontSize: 11, fontWeight: '500' },
  notifBody: { fontSize: 13, lineHeight: 18 },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4CAF50',
  },
  emptyState: {
    paddingTop: 80,
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    padding: 40,
    borderRadius: 28,
    width: '100%',
  },
  emptyIconBg: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
  emptySubtitle: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  footer: {
    borderTopWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 12,
    alignItems: 'center',
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  clearBtnText: { fontSize: 14, fontWeight: '600', color: theme.error },
});

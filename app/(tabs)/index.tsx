import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { theme, Radius } from '../../constants/theme';
import { useApp } from '../../contexts/AppContext';
import { useResponsive } from '../../hooks/useResponsive';
import { useAlert, useAuth } from '../../template';
import { useUserProfile } from '../../hooks/useUserProfile';
import { Avatar } from '../../components/ui/Avatar';
import { WeecoLabBanner } from '../../components/ui/WeecoLabBanner';
import { GradientBackground } from '../../components/layout/GradientBackground';
import { NeuCard } from '../../components/ui/NeuCard';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useNotifications } from '../../hooks/useNotifications';

const TIER_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  essential: { label: 'Essentiel', color: '#94A3B8', icon: 'shield-outline' },
  premium: { label: 'Premium', color: '#F5A623', icon: 'star' },
  elite: { label: 'Elite', color: '#7C3AED', icon: 'diamond' },
  starter: { label: 'Starter', color: '#94A3B8', icon: 'shield-outline' },
  pro: { label: 'Pro', color: '#F5A623', icon: 'star' },
  expert: { label: 'Expert', color: '#7C3AED', icon: 'diamond' },
};

export default function ProfilScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { matches, subscriptionTier, points } = useApp();
  const { showAlert } = useAlert();
  const { logout, user } = useAuth();
  const { profile, profileLoading } = useUserProfile();
  const responsive = useResponsive();
  const { colors, isDark } = useTheme();
  const { t } = useLanguage();
  const { unreadCount } = useNotifications();

  const tierInfo = TIER_CONFIG[subscriptionTier] || TIER_CONFIG.premium;
  const displayName = profile?.full_name || profile?.company_name || user?.email?.split('@')[0] || 'Utilisateur';
  const displayInitials = displayName.substring(0, 1).toUpperCase();

  const divider = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(180,184,190,0.22)';
  const pressBg = isDark ? '#232528' : 'rgba(0,0,0,0.03)';

  const menuItems = [
    { icon: 'calendar-month', label: t('menu.bookings'), subtitle: t('menu.bookingsSub'), route: '/booking' },
    { icon: 'settings', label: t('menu.settings'), subtitle: t('menu.settingsSub'), route: '/settings' },
    { icon: 'notifications', label: t('menu.notifications'), subtitle: t('menu.notificationsSub'), route: '/notifications', badge: unreadCount },
    { icon: 'shield', label: t('menu.privacy'), subtitle: t('menu.privacySub'), route: '/privacy' },
    { icon: 'help-outline', label: t('menu.help'), subtitle: t('menu.helpSub'), route: '/help' },
  ];

  const handleLogout = () => {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    showAlert(t('profile.logout'), t('profile.logoutConfirm'), [
      { text: t('profile.cancel'), style: 'cancel' },
      { text: t('profile.disconnect'), style: 'destructive', onPress: async () => { const { error } = await logout(); if (error) showAlert(t('common.error'), error); } },
    ]);
  };

  if (profileLoading) {
    return (
      <GradientBackground>
        <SafeAreaView edges={['top']} style={s.container}>
          <WeecoLabBanner />
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ActivityIndicator size="large" color="#86C540" />
          </View>
        </SafeAreaView>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <SafeAreaView edges={['top']} style={s.container}>
        <WeecoLabBanner />
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 100, paddingHorizontal: 16 }} showsVerticalScrollIndicator={false}>

          {/* Profile Header Card */}
          <NeuCard style={s.profileCard} elevated>
            <View style={s.avatarRow}>
              <Avatar initial={displayInitials} color="#86C540" size={72} fontSize={28} name={displayName} />
            </View>
            <Text style={[s.displayName, { color: colors.textPrimary }]} numberOfLines={1}>{displayName}</Text>
            <Text style={[s.email, { color: colors.textSecondary }]} numberOfLines={1}>{user?.email}</Text>

            <Pressable
              style={[s.tierBadge, { borderColor: tierInfo.color + '40', backgroundColor: isDark ? tierInfo.color + '15' : tierInfo.color + '0C' }]}
              onPress={() => router.push('/subscription')}
            >
              <Ionicons name={tierInfo.icon as any} size={14} color={tierInfo.color} />
              <Text style={[s.tierText, { color: tierInfo.color }]}>{t('profile.plan')} {tierInfo.label}</Text>
              <Ionicons name="chevron-forward" size={13} color={tierInfo.color} />
            </Pressable>

            <Pressable
              style={({ pressed }) => [s.editBtn, pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] }]}
              onPress={() => router.push('/edit-profile' as any)}
            >
              <LinearGradient colors={['#86C540', '#5FA01F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.editBtnGradient}>
                <Ionicons name="create-outline" size={16} color="#FFF" />
                <Text style={s.editBtnText}>{t('profile.editProfile')}</Text>
              </LinearGradient>
            </Pressable>
          </NeuCard>

          {/* Stats Row — 3 equal cards */}
          <View style={s.statsRow}>
            <NeuCard style={s.statCard}>
              <Text style={s.statEmoji}>💚</Text>
              <Text style={[s.statValue, { color: '#86C540' }]}>{matches.length}</Text>
              <Text style={[s.statLabel, { color: colors.textSecondary }]}>{t('profile.matches')}</Text>
            </NeuCard>
            <NeuCard style={s.statCard}>
              <Text style={s.statEmoji}>🎓</Text>
              <Text style={[s.statValue, { color: '#F97316' }]}>12</Text>
              <Text style={[s.statLabel, { color: colors.textSecondary }]}>{t('profile.formations')}</Text>
            </NeuCard>
            <NeuCard style={s.statCard}>
              <Text style={s.statEmoji}>⭐</Text>
              <Text style={[s.statValue, { color: '#F5A623' }]}>{points}</Text>
              <Text style={[s.statLabel, { color: colors.textSecondary }]}>{t('profile.points')}</Text>
            </NeuCard>
          </View>

          {/* Points Banner */}
          <NeuCard style={s.pointsCard}>
            <View style={s.pointsRow}>
              <Text style={s.pointsEmoji}>⭐</Text>
              <View style={s.pointsInfo}>
                <Text style={s.pointsValue}>{points} {t('profile.points')}</Text>
                <Text style={[s.pointsSub, { color: colors.textSecondary }]}>{t('profile.usableForSubscription')}</Text>
              </View>
              <Pressable style={s.detailsBtn} onPress={() => router.push('/subscription')}>
                <LinearGradient colors={['#F5A623', '#E8920A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.detailsBtnInner}>
                  <Text style={s.detailsBtnText}>{t('profile.details')}</Text>
                </LinearGradient>
              </Pressable>
            </View>
          </NeuCard>

          {/* Menu List */}
          <NeuCard style={s.menuCard}>
            {menuItems.map((item, index) => (
              <Pressable
                key={index}
                style={({ pressed }) => [
                  s.menuRow,
                  { borderBottomColor: divider },
                  index === menuItems.length - 1 && { borderBottomWidth: 0 },
                  pressed && { backgroundColor: pressBg },
                ]}
                onPress={() => { if (Platform.OS !== 'web') Haptics.selectionAsync(); router.push(item.route as any); }}
              >
                <View style={[s.menuIcon, { backgroundColor: isDark ? '#1A2A1A' : 'rgba(134,197,64,0.08)' }]}>
                  <MaterialIcons name={item.icon as any} size={20} color="#86C540" />
                </View>
                <View style={s.menuText}>
                  <Text style={[s.menuLabel, { color: colors.textPrimary }]} numberOfLines={1}>{item.label}</Text>
                  <Text style={[s.menuSub, { color: colors.textTertiary }]} numberOfLines={1}>{item.subtitle}</Text>
                </View>
                {(item as any).badge > 0 ? (
                  <View style={s.badge}><Text style={s.badgeText}>{(item as any).badge > 99 ? '99+' : (item as any).badge}</Text></View>
                ) : null}
                <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
              </Pressable>
            ))}
          </NeuCard>

          {/* Quick Links */}
          <View style={s.quickLinks}>
            <Pressable style={({ pressed }) => [s.quickLink, pressed && { opacity: 0.7 }]} onPress={() => router.push('/(tabs)/posts' as any)}>
              <NeuCard style={s.quickLinkInner}>
                <Ionicons name="document-text" size={18} color="#86C540" />
                <Text style={[s.quickLinkText, { color: colors.textPrimary }]}>{t('tab.posts')}</Text>
              </NeuCard>
            </Pressable>
            <Pressable style={({ pressed }) => [s.quickLink, pressed && { opacity: 0.7 }]} onPress={() => router.push('/(tabs)/games' as any)}>
              <NeuCard style={s.quickLinkInner}>
                <Ionicons name="game-controller" size={18} color="#7C3AED" />
                <Text style={[s.quickLinkText, { color: colors.textPrimary }]}>{t('tab.brainGym')}</Text>
              </NeuCard>
            </Pressable>
            {profile?.role === 'admin' ? (
              <Pressable style={({ pressed }) => [s.quickLink, pressed && { opacity: 0.7 }]} onPress={() => router.push('/admin' as any)}>
                <NeuCard style={s.quickLinkInner}>
                  <MaterialIcons name="admin-panel-settings" size={18} color="#F97316" />
                  <Text style={[s.quickLinkText, { color: colors.textPrimary }]}>Admin</Text>
                </NeuCard>
              </Pressable>
            ) : null}
          </View>

          {/* Logout */}
          <Pressable style={[s.logoutBtn, { backgroundColor: isDark ? 'rgba(239,68,68,0.10)' : 'rgba(239,68,68,0.06)', borderColor: 'rgba(239,68,68,0.14)' }]} onPress={handleLogout}>
            <MaterialIcons name="logout" size={17} color={theme.error} />
            <Text style={s.logoutText}>{t('profile.logout')}</Text>
          </Pressable>

          <Text style={[s.version, { color: colors.textTertiary }]}>{t('profile.version')}</Text>
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },

  // Profile Card
  profileCard: {
    marginTop: 8,
    paddingTop: 24,
    paddingBottom: 20,
    paddingHorizontal: 20,
    alignItems: 'center' as const,
  },
  avatarRow: { marginBottom: 12 },
  displayName: { fontSize: 20, fontWeight: '700', letterSpacing: -0.3 },
  email: { fontSize: 13, marginTop: 2 },
  tierBadge: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1.5,
    borderRadius: 999,
    gap: 5,
  },
  tierText: { fontSize: 12, fontWeight: '700' },
  editBtn: { marginTop: 16, borderRadius: 12, overflow: 'hidden', width: '100%' },
  editBtnGradient: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
  },
  editBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },

  // Stats
  statsRow: {
    flexDirection: 'row' as const,
    marginTop: 12,
    gap: 8,
  },
  statCard: {
    flex: 1,
    alignItems: 'center' as const,
    paddingVertical: 14,
    paddingHorizontal: 4,
  },
  statEmoji: { fontSize: 18, marginBottom: 4 },
  statValue: { fontSize: 18, fontWeight: '800' },
  statLabel: { fontSize: 10, fontWeight: '600', marginTop: 2, textAlign: 'center' as const },

  // Points
  pointsCard: {
    marginTop: 12,
    padding: 16,
  },
  pointsRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
  },
  pointsEmoji: { fontSize: 20, marginRight: 12 },
  pointsInfo: { flex: 1 },
  pointsValue: { fontSize: 18, fontWeight: '800', color: '#F5A623' },
  pointsSub: { fontSize: 11, marginTop: 1 },
  detailsBtn: { borderRadius: 999, overflow: 'hidden' },
  detailsBtnInner: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999 },
  detailsBtnText: { fontSize: 12, fontWeight: '700', color: '#FFF' },

  // Menu
  menuCard: { marginTop: 12 },
  menuRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
    gap: 10,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  menuText: { flex: 1 },
  menuLabel: { fontSize: 14, fontWeight: '600' },
  menuSub: { fontSize: 11, marginTop: 1 },
  badge: {
    backgroundColor: '#EF4444',
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingHorizontal: 5,
    marginRight: 4,
  },
  badgeText: { fontSize: 10, fontWeight: '700', color: '#FFF' },

  // Quick Links
  quickLinks: { flexDirection: 'row' as const, gap: 8, marginTop: 12 },
  quickLink: { flex: 1 },
  quickLinkInner: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingVertical: 12,
    gap: 6,
  },
  quickLinkText: { fontSize: 11, fontWeight: '600' },

  // Logout
  logoutBtn: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    marginTop: 16,
    paddingVertical: 13,
    borderWidth: 1,
    borderRadius: 14,
    gap: 8,
  },
  logoutText: { fontSize: 14, fontWeight: '600', color: theme.error },
  version: { textAlign: 'center' as const, fontSize: 12, marginTop: 14 },
});

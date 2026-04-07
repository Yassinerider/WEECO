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
import { theme } from '../../constants/theme';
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
  const { colors, isDark, isGlass } = useTheme();
  const { t } = useLanguage();
  const { unreadCount } = useNotifications();

  const tierInfo = TIER_CONFIG[subscriptionTier] || TIER_CONFIG.premium;
  const displayName = profile?.full_name || profile?.company_name || user?.email?.split('@')[0] || 'Utilisateur';
  const displayInitials = displayName.substring(0, 1).toUpperCase();

  const menuItems = [
    { icon: 'calendar-month', label: t('menu.bookings'), subtitle: t('menu.bookingsSub'), route: '/booking' },
    { icon: 'settings', label: t('menu.settings'), subtitle: t('menu.settingsSub'), route: '/settings' },
    { icon: 'notifications', label: t('menu.notifications'), subtitle: t('menu.notificationsSub'), route: '/notifications', badge: unreadCount },
    { icon: 'tune', label: t('menu.notificationsSub'), subtitle: 'Parametres des alertes', route: '/notifications-settings' },
    { icon: 'shield', label: t('menu.privacy'), subtitle: t('menu.privacySub'), route: '/privacy' },
    { icon: 'help-outline', label: t('menu.help'), subtitle: t('menu.helpSub'), route: '/help' },
  ];

  const handleLogout = () => {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    showAlert(
      t('profile.logout'),
      t('profile.logoutConfirm'),
      [
        { text: t('profile.cancel'), style: 'cancel' },
        {
          text: t('profile.disconnect'),
          style: 'destructive',
          onPress: async () => {
            const { error } = await logout();
            if (error) showAlert(t('common.error'), error);
          },
        },
      ]
    );
  };

  if (profileLoading) {
    return (
      <GradientBackground>
        <SafeAreaView edges={['top']} style={s.container}>
          <WeecoLabBanner />
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ActivityIndicator size="large" color="#4CAF50" />
          </View>
        </SafeAreaView>
      </GradientBackground>
    );
  }

  const iconBgColor = isDark ? '#1A2A1A' : isGlass ? 'rgba(76,175,80,0.10)' : '#DCF3DD';

  return (
    <GradientBackground>
    <SafeAreaView edges={['top']} style={s.container}>
      <WeecoLabBanner />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 20, paddingHorizontal: 16 }} showsVerticalScrollIndicator={false}>
        <View style={responsive.isDesktop ? s.desktopWrapper : undefined}>

          {/* Profile Header Card */}
          <NeuCard style={s.profileHeader} elevated>
            <View style={s.avatarGlow}>
              <View style={[s.avatarOuterRing, {
                borderColor: isDark ? '#4CAF5060' : isGlass ? 'rgba(76,175,80,0.18)' : '#4CAF5030',
                backgroundColor: isDark ? '#4CAF5015' : isGlass ? 'rgba(76,175,80,0.06)' : '#4CAF5008',
              }]}>
                <View style={[s.avatarInnerGlow, {
                  backgroundColor: isDark ? '#4CAF5020' : isGlass ? 'rgba(76,175,80,0.08)' : '#4CAF500C',
                }]}>
                  <Avatar initial={displayInitials} color="#4CAF50" size={88} fontSize={34} name={displayName} />
                </View>
              </View>
            </View>
            <Text style={[s.companyName, { color: colors.textPrimary }]}>{displayName}</Text>
            <Text style={[s.companyType, { color: colors.textSecondary }]}>{user?.email}</Text>

            {/* Tier badge */}
            <Pressable
              style={[s.tierBadge, {
                borderColor: tierInfo.color + '40',
                backgroundColor: isDark ? tierInfo.color + '15' : isGlass ? tierInfo.color + '0A' : tierInfo.color + '0C',
              }]}
              onPress={() => router.push('/subscription')}
            >
              <Ionicons name={tierInfo.icon as any} size={15} color={tierInfo.color} />
              <Text style={[s.tierBadgeText, { color: tierInfo.color }]}>{t('profile.plan')} {tierInfo.label}</Text>
              <Ionicons name="chevron-forward" size={14} color={tierInfo.color} />
            </Pressable>

            {/* Edit profile button */}
            <Pressable
              style={[s.editProfileButton, {
                backgroundColor: isDark ? '#21262D' : isGlass ? 'rgba(210,218,230,0.5)' : '#DDE3EB',
                borderColor: isDark ? '#2D333B' : isGlass ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.5)',
                borderTopColor: isDark ? '#2D333B' : 'rgba(255,255,255,0.65)',
                borderLeftColor: isDark ? '#2D333B' : 'rgba(255,255,255,0.55)',
              }]}
              onPress={() => router.push('/edit-profile' as any)}
            >
              <Text style={[s.editProfileText, { color: colors.textPrimary }]}>{t('profile.editProfile')}</Text>
            </Pressable>
          </NeuCard>

          {/* Points Card */}
          <NeuCard style={[s.pointsCard, {
            backgroundColor: isDark ? '#1C1A10' : isGlass ? 'rgba(255,249,236,0.65)' : '#FFF9EC',
          }]}>
            <View style={[s.pointsIconBg, {
              backgroundColor: isDark ? '#3D350D' : isGlass ? 'rgba(255,237,181,0.6)' : '#FFEDB5',
            }]}>
              <Ionicons name="star" size={24} color="#F5A623" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.pointsValue}>{points} {t('profile.points')}</Text>
              <Text style={[s.pointsSubtext, { color: colors.textSecondary }]}>{t('profile.usableForSubscription')}</Text>
            </View>
            <Pressable style={s.pointsDetailBtn} onPress={() => router.push('/subscription')}>
              <LinearGradient colors={['#F5A623', '#E8920A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.pointsDetailGradient}>
                <Text style={s.pointsDetailText}>{t('profile.details')}</Text>
              </LinearGradient>
            </Pressable>
          </NeuCard>

          {/* Stats Row */}
          <View style={s.statsRow}>
            <NeuCard style={s.statItem}>
              <Ionicons name="heart" size={22} color="#4CAF50" />
              <Text style={[s.statValue, { color: '#4CAF50' }]}>{matches.length}</Text>
              <Text style={[s.statLabel, { color: colors.textSecondary }]}>{t('profile.matches')}</Text>
            </NeuCard>
            <NeuCard style={s.statItem}>
              <MaterialIcons name="school" size={22} color="#F97316" />
              <Text style={[s.statValue, { color: '#F97316' }]}>12</Text>
              <Text style={[s.statLabel, { color: colors.textSecondary }]}>{t('profile.formations')}</Text>
            </NeuCard>
            <NeuCard style={s.statItem}>
              <Ionicons name="star" size={22} color="#F5A623" />
              <Text style={[s.statValue, { color: '#F5A623' }]}>{points}</Text>
              <Text style={[s.statLabel, { color: colors.textSecondary }]}>{t('profile.points')}</Text>
            </NeuCard>
          </View>

          {/* Menu Section */}
          <NeuCard style={s.menuSection}>
            {menuItems.map((item, index) => (
              <Pressable
                key={index}
                style={({ pressed }) => [
                  s.menuItem,
                  { borderBottomColor: isDark ? colors.borderLight : isGlass ? 'rgba(190,200,215,0.18)' : 'rgba(190,200,215,0.25)' },
                  index === menuItems.length - 1 && { borderBottomWidth: 0 },
                  pressed && { backgroundColor: isDark ? '#1A1F26' : isGlass ? 'rgba(200,210,225,0.25)' : 'rgba(210,218,228,0.4)' },
                ]}
                onPress={() => {
                  if (Platform.OS !== 'web') Haptics.selectionAsync();
                  router.push(item.route as any);
                }}
              >
                <View style={[s.menuIconBg, { backgroundColor: iconBgColor }]}>
                  <MaterialIcons name={item.icon as any} size={20} color="#4CAF50" />
                </View>
                <View style={s.menuTextContainer}>
                  <Text style={[s.menuLabel, { color: colors.textPrimary }]}>{item.label}</Text>
                  <Text style={[s.menuSubtitle, { color: colors.textTertiary }]}>{item.subtitle}</Text>
                </View>
                {(item as any).badge > 0 ? (
                  <View style={s.menuBadge}>
                    <Text style={s.menuBadgeText}>{(item as any).badge > 99 ? '99+' : (item as any).badge}</Text>
                  </View>
                ) : null}
                <Ionicons name="chevron-forward" size={17} color={colors.textTertiary} />
              </Pressable>
            ))}
          </NeuCard>

          {profile?.role === 'admin' ? (
            <NeuCard style={s.adminButton}>
              <Pressable style={s.adminButtonInner} onPress={() => router.push('/admin' as any)}>
                <MaterialIcons name="admin-panel-settings" size={20} color="#4CAF50" />
                <Text style={s.adminButtonText}>{t('profile.adminPanel')}</Text>
              </Pressable>
            </NeuCard>
          ) : null}

          <Pressable style={s.logoutButton} onPress={handleLogout}>
            <MaterialIcons name="logout" size={18} color={theme.error} />
            <Text style={s.logoutText}>{t('profile.logout')}</Text>
          </Pressable>

          <Text style={[s.versionText, { color: colors.textTertiary }]}>{t('profile.version')}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
    </GradientBackground>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  desktopWrapper: { maxWidth: 960, width: '100%', alignSelf: 'center' as const },
  profileHeader: {
    alignItems: 'center' as const,
    paddingTop: 28,
    paddingBottom: 24,
    marginTop: 12,
    borderRadius: 24,
  },
  avatarGlow: { marginBottom: 4 },
  avatarOuterRing: {
    borderWidth: 3.5,
    borderRadius: 58,
    padding: 5,
  },
  avatarInnerGlow: {
    borderRadius: 50,
    padding: 3,
  },
  companyName: { fontSize: 22, fontWeight: '800', marginTop: 12, letterSpacing: 0.2 },
  companyType: { fontSize: 14, marginTop: 4 },
  tierBadge: {
    flexDirection: 'row' as const, alignItems: 'center' as const, marginTop: 14,
    paddingHorizontal: 18, paddingVertical: 9, borderRadius: 22, borderWidth: 1.5, gap: 6,
  },
  tierBadgeText: { fontSize: 13, fontWeight: '700' },
  editProfileButton: {
    marginTop: 12, paddingHorizontal: 28, paddingVertical: 11, borderRadius: 22,
    borderWidth: 1,
  },
  editProfileText: { fontSize: 14, fontWeight: '600' },
  pointsCard: {
    flexDirection: 'row' as const, alignItems: 'center' as const,
    borderRadius: 24, padding: 18, marginTop: 16, gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(245,166,35,0.15)',
  },
  pointsIconBg: { width: 48, height: 48, borderRadius: 24, alignItems: 'center' as const, justifyContent: 'center' as const },
  pointsValue: { fontSize: 20, fontWeight: '800', color: '#F5A623' },
  pointsSubtext: { fontSize: 11, marginTop: 2 },
  pointsDetailBtn: { borderRadius: 14, overflow: 'hidden' as const },
  pointsDetailGradient: { paddingHorizontal: 18, paddingVertical: 9, borderRadius: 14 },
  pointsDetailText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  statsRow: { flexDirection: 'row' as const, gap: 10, marginTop: 16 },
  statItem: {
    flex: 1, alignItems: 'center' as const,
    borderRadius: 24, paddingVertical: 20, gap: 4,
  },
  statValue: { fontSize: 26, fontWeight: '800' },
  statLabel: { fontSize: 11, fontWeight: '500' },
  menuSection: { borderRadius: 24, marginTop: 16 },
  menuItem: {
    flexDirection: 'row' as const, alignItems: 'center' as const,
    paddingVertical: 15, paddingHorizontal: 16, borderBottomWidth: 1, gap: 12,
  },
  menuIconBg: { width: 42, height: 42, borderRadius: 14, alignItems: 'center' as const, justifyContent: 'center' as const },
  menuTextContainer: { flex: 1 },
  menuLabel: { fontSize: 15, fontWeight: '600' },
  menuSubtitle: { fontSize: 11, marginTop: 2 },
  logoutButton: {
    flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const,
    marginTop: 22, paddingVertical: 14, borderRadius: 22,
    backgroundColor: 'rgba(239,68,68,0.07)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.15)', gap: 8,
  },
  logoutText: { fontSize: 14, fontWeight: '600', color: theme.error },
  adminButton: { borderRadius: 24, marginTop: 16 },
  adminButtonInner: {
    flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const,
    paddingVertical: 14, gap: 8,
  },
  adminButtonText: { fontSize: 14, fontWeight: '600', color: '#4CAF50' },
  menuBadge: {
    backgroundColor: '#EF4444',
    minWidth: 22, height: 22, borderRadius: 11,
    alignItems: 'center' as const, justifyContent: 'center' as const,
    paddingHorizontal: 6, marginRight: 4,
  },
  menuBadgeText: { fontSize: 11, fontWeight: '700' as const, color: '#FFFFFF' },
  versionText: { textAlign: 'center' as const, fontSize: 12, marginTop: 20, marginBottom: 8 },
});

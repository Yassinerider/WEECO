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
import { Image } from 'expo-image';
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
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

const TIER_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  essential: { label: 'Essentiel', color: '#94A3B8', icon: 'shield-outline' },
  premium: { label: 'Premium', color: '#F59E0B', icon: 'star' },
  elite: { label: 'Elite', color: '#7C3AED', icon: 'diamond' },
  starter: { label: 'Starter', color: '#94A3B8', icon: 'shield-outline' },
  pro: { label: 'Pro', color: '#F59E0B', icon: 'star' },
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
  const { colors, isDark, shadows } = useTheme();
  const { t } = useLanguage();

  const tierInfo = TIER_CONFIG[subscriptionTier] || TIER_CONFIG.premium;
  const displayName = profile?.full_name || profile?.company_name || user?.email?.split('@')[0] || 'Utilisateur';
  const displayInitials = displayName.substring(0, 1).toUpperCase();
  const roleLabel = profile?.role === 'trainer' ? t('profile.trainer') : t('profile.company');

  const menuItems = [
    { icon: 'calendar-month', label: t('menu.bookings'), subtitle: t('menu.bookingsSub'), route: '/booking' },
    { icon: 'settings', label: t('menu.settings'), subtitle: t('menu.settingsSub'), route: '/settings' },
    { icon: 'notifications', label: t('menu.notifications'), subtitle: t('menu.notificationsSub'), route: '/notifications-settings' },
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
        <SafeAreaView edges={['top']} style={styles.container}>
          <WeecoLabBanner />
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ActivityIndicator size="large" color={theme.primary} />
          </View>
        </SafeAreaView>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
    <SafeAreaView edges={['top']} style={styles.container}>
      <WeecoLabBanner />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 16 }} showsVerticalScrollIndicator={false}>
        <View style={responsive.isDesktop ? styles.desktopWrapper : undefined}>
          {/* Profile Header Card */}
          <View style={[styles.profileHeader, { backgroundColor: colors.surface, ...shadows.neumorphic }]}>
            {/* Green glowing avatar */}
            <View style={styles.avatarGlow}>
              <View style={[styles.avatarOuterRing, { borderColor: isDark ? '#2E9D3E80' : '#2E9D3E30', backgroundColor: isDark ? '#2E9D3E15' : '#2E9D3E08' }]}>
                <Avatar initial={displayInitials} color={theme.primary} size={90} fontSize={34} name={displayName} />
              </View>
            </View>
            <Text style={[styles.companyName, { color: colors.textPrimary }]}>{displayName}</Text>
            <Text style={[styles.companyType, { color: colors.textSecondary }]}>{user?.email}</Text>

            {/* Tier badge - orange/gold pill */}
            <Pressable
              style={[styles.tierBadge, { borderColor: tierInfo.color + '50', backgroundColor: isDark ? tierInfo.color + '18' : tierInfo.color + '0C' }]}
              onPress={() => router.push('/subscription')}
            >
              <Ionicons name={tierInfo.icon as any} size={15} color={tierInfo.color} />
              <Text style={[styles.tierBadgeText, { color: tierInfo.color }]}>{t('profile.plan')} {tierInfo.label}</Text>
              <Ionicons name="chevron-forward" size={13} color={tierInfo.color} />
            </Pressable>

            {/* Edit profile button - light grey pill */}
            <Pressable
              style={[styles.editProfileButton, {
                backgroundColor: isDark ? '#21262D' : '#E8ECF0',
                borderColor: isDark ? '#2D333B' : '#D0D6DC',
              }]}
              onPress={() => router.push('/edit-profile' as any)}
            >
              <Text style={[styles.editProfileText, { color: colors.textPrimary }]}>{t('profile.editProfile')}</Text>
            </Pressable>
          </View>

          {/* Points Card - warm golden */}
          <View style={[styles.pointsCard, {
            marginHorizontal: responsive.horizontalPadding,
            backgroundColor: isDark ? '#1C1A10' : '#FFFDF5',
            borderColor: isDark ? '#3D3520' : '#F0E6C8',
            ...shadows.card,
          }]}>
            <View style={[styles.pointsIconBg, { backgroundColor: isDark ? '#3D350D' : '#FFF3D0' }]}>
              <Ionicons name="star" size={24} color="#F5A623" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.pointsValue}>{points} {t('profile.points')}</Text>
              <Text style={[styles.pointsSubtext, { color: colors.textSecondary }]}>{t('profile.usableForSubscription')}</Text>
            </View>
            <Pressable style={styles.pointsDetailBtn} onPress={() => router.push('/subscription')}>
              <Text style={styles.pointsDetailText}>{t('profile.details')}</Text>
            </Pressable>
          </View>

          {/* Stats Row - 3 separate white cards */}
          <View style={[styles.statsRow, { marginHorizontal: responsive.horizontalPadding }]}>
            <View style={[styles.statItem, { backgroundColor: colors.surface, ...shadows.neumorphic }]}>
              <Ionicons name="heart" size={22} color={theme.primary} />
              <Text style={[styles.statValue, { color: theme.primary }]}>{matches.length}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('profile.matches')}</Text>
            </View>
            <View style={[styles.statItem, { backgroundColor: colors.surface, ...shadows.neumorphic }]}>
              <MaterialIcons name="school" size={22} color={theme.accent} />
              <Text style={[styles.statValue, { color: theme.accent }]}>12</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('profile.formations')}</Text>
            </View>
            <View style={[styles.statItem, { backgroundColor: colors.surface, ...shadows.neumorphic }]}>
              <Ionicons name="star" size={22} color="#F5A623" />
              <Text style={[styles.statValue, { color: '#F5A623' }]}>{points}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('profile.points')}</Text>
            </View>
          </View>

          {/* Menu Section */}
          <View style={[styles.menuSection, { marginHorizontal: responsive.horizontalPadding, backgroundColor: colors.surface, ...shadows.neumorphic }]}>
            {menuItems.map((item, index) => (
              <Pressable
                key={index}
                style={({ pressed }) => [
                  styles.menuItem,
                  { borderBottomColor: colors.borderLight },
                  index === menuItems.length - 1 && { borderBottomWidth: 0 },
                  pressed && { backgroundColor: colors.surfaceTinted },
                ]}
                onPress={() => {
                  if (Platform.OS !== 'web') Haptics.selectionAsync();
                  router.push(item.route as any);
                }}
              >
                <View style={[styles.menuIconBg, { backgroundColor: isDark ? '#1A2A1A' : '#E8F5E9' }]}>
                  <MaterialIcons name={item.icon as any} size={22} color={theme.primary} />
                </View>
                <View style={styles.menuTextContainer}>
                  <Text style={[styles.menuLabel, { color: colors.textPrimary }]}>{item.label}</Text>
                  <Text style={[styles.menuSubtitle, { color: colors.textTertiary }]}>{item.subtitle}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
              </Pressable>
            ))}
          </View>

          {profile?.role === 'admin' ? (
            <Pressable style={[styles.adminButton, { marginHorizontal: responsive.horizontalPadding, backgroundColor: colors.surface, ...shadows.card }]} onPress={() => router.push('/admin' as any)}>
              <MaterialIcons name="admin-panel-settings" size={20} color={theme.primary} />
              <Text style={styles.adminButtonText}>{t('profile.adminPanel')}</Text>
            </Pressable>
          ) : null}

          <Pressable style={[styles.logoutButton, { marginHorizontal: responsive.horizontalPadding }]} onPress={handleLogout}>
            <MaterialIcons name="logout" size={20} color={theme.error} />
            <Text style={styles.logoutText}>{t('profile.logout')}</Text>
          </Pressable>

          <Text style={[styles.versionText, { color: colors.textTertiary }]}>{t('profile.version')}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  desktopWrapper: { maxWidth: 960, width: '100%', alignSelf: 'center' as const },
  profileHeader: {
    alignItems: 'center' as const,
    paddingTop: 28,
    paddingBottom: 24,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 24,
  },
  avatarGlow: {
    marginBottom: 4,
  },
  avatarOuterRing: {
    borderWidth: 4,
    borderRadius: 56,
    padding: 5,
  },
  companyName: { fontSize: 22, fontWeight: '700', marginTop: 12 },
  companyType: { fontSize: 14, marginTop: 3 },
  tierBadge: {
    flexDirection: 'row' as const, alignItems: 'center' as const, marginTop: 14,
    paddingHorizontal: 18, paddingVertical: 9, borderRadius: 22, borderWidth: 1.5, gap: 6,
  },
  tierBadgeText: { fontSize: 13, fontWeight: '700' },
  editProfileButton: {
    marginTop: 12, paddingHorizontal: 28, paddingVertical: 10, borderRadius: 22, borderWidth: 1,
  },
  editProfileText: { fontSize: 14, fontWeight: '600' },
  pointsCard: {
    flexDirection: 'row' as const, alignItems: 'center' as const,
    borderRadius: 22, padding: 16, marginTop: 16, marginBottom: 16, gap: 12, borderWidth: 1,
  },
  pointsIconBg: { width: 48, height: 48, borderRadius: 24, alignItems: 'center' as const, justifyContent: 'center' as const },
  pointsValue: { fontSize: 20, fontWeight: '800', color: '#F5A623' },
  pointsSubtext: { fontSize: 12, marginTop: 2 },
  pointsDetailBtn: { backgroundColor: '#F5A623', borderRadius: 14, paddingHorizontal: 18, paddingVertical: 9 },
  pointsDetailText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  statsRow: { flexDirection: 'row' as const, gap: 10, marginBottom: 16 },
  statItem: {
    flex: 1, alignItems: 'center' as const,
    borderRadius: 22, paddingVertical: 20, gap: 4,
  },
  statValue: { fontSize: 26, fontWeight: '800' },
  statLabel: { fontSize: 12, fontWeight: '500' },
  menuSection: { borderRadius: 22, overflow: 'hidden' as const },
  menuItem: {
    flexDirection: 'row' as const, alignItems: 'center' as const,
    paddingVertical: 15, paddingHorizontal: 16, borderBottomWidth: 1,
  },
  menuIconBg: { width: 42, height: 42, borderRadius: 14, alignItems: 'center' as const, justifyContent: 'center' as const },
  menuTextContainer: { flex: 1, marginLeft: 12 },
  menuLabel: { fontSize: 15, fontWeight: '600' },
  menuSubtitle: { fontSize: 12, marginTop: 1 },
  logoutButton: {
    flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const,
    marginTop: 24, paddingVertical: 14, borderRadius: 22,
    backgroundColor: 'rgba(239,68,68,0.08)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.18)', gap: 8,
  },
  logoutText: { fontSize: 15, fontWeight: '600', color: theme.error },
  adminButton: {
    flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const,
    marginTop: 16, paddingVertical: 14, borderRadius: 22, gap: 8,
  },
  adminButtonText: { fontSize: 15, fontWeight: '600', color: theme.primary },
  versionText: { textAlign: 'center' as const, fontSize: 12, marginTop: 20 },
});

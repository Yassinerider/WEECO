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

  // Glass-specific radii
  const glR = isGlass ? 45 : 24;
  const glRMed = isGlass ? 35 : 24;
  const glRSm = isGlass ? 22 : 14;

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

  const iconBgColor = isDark ? '#1A2A1A' : isGlass ? 'rgba(76,175,80,0.08)' : '#DCF3DD';
  // Extra bottom padding for floating tab bar in glass mode
  const bottomPad = isGlass ? insets.bottom + 100 : insets.bottom + 20;

  return (
    <GradientBackground>
    <SafeAreaView edges={['top']} style={s.container}>
      <WeecoLabBanner />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: bottomPad, paddingHorizontal: 16 }} showsVerticalScrollIndicator={false}>
        <View style={responsive.isDesktop ? s.desktopWrapper : undefined}>

          {/* Profile Header Card */}
          <NeuCard style={[s.profileHeader, { borderRadius: glR }]} elevated>
            {/* Avatar with white border ring + online dot (glass mode) */}
            <View style={s.avatarGlow}>
              {isGlass ? (
                <View style={s.glassAvatarWrapper}>
                  <View style={s.glassAvatarRing}>
                    <Avatar initial={displayInitials} color="#4CAF50" size={110} fontSize={42} name={displayName} />
                  </View>
                  {/* Online indicator dot */}
                  <View style={s.onlineDot} />
                </View>
              ) : (
                <View style={[s.avatarOuterRing, {
                  borderColor: isDark ? '#4CAF5060' : '#4CAF5030',
                  backgroundColor: isDark ? '#4CAF5015' : '#4CAF5008',
                }]}>
                  <View style={[s.avatarInnerGlow, {
                    backgroundColor: isDark ? '#4CAF5020' : '#4CAF500C',
                  }]}>
                    <Avatar initial={displayInitials} color="#4CAF50" size={88} fontSize={34} name={displayName} />
                  </View>
                </View>
              )}
            </View>

            <Text style={[s.companyName, { color: colors.textPrimary, fontSize: isGlass ? 24 : 22 }]}>{displayName}</Text>
            <Text style={[s.companyType, { color: colors.textSecondary, fontSize: isGlass ? 13 : 14 }]}>{user?.email}</Text>

            {/* Tier badge */}
            <Pressable
              style={[s.tierBadge, {
                borderColor: tierInfo.color + '40',
                backgroundColor: isDark ? tierInfo.color + '15' : isGlass
                  ? 'rgba(255,237,213,0.55)' : tierInfo.color + '0C',
                borderRadius: isGlass ? 24 : 22,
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
                backgroundColor: isDark ? '#21262D' : isGlass
                  ? 'rgba(255,255,255,0.75)' : '#DDE3EB',
                borderColor: isDark ? '#2D333B' : isGlass
                  ? 'rgba(255,255,255,0.60)' : 'rgba(255,255,255,0.5)',
                borderRadius: isGlass ? 22 : 22,
              }]}
              onPress={() => router.push('/edit-profile' as any)}
            >
              <Text style={[s.editProfileText, { color: colors.textPrimary, fontWeight: '700' }]}>{t('profile.editProfile')}</Text>
            </Pressable>
          </NeuCard>

          {/* Points Card */}
          <NeuCard style={[s.pointsCard, {
            backgroundColor: isDark ? '#1C1A10' : isGlass ? 'rgba(255,255,255,0.45)' : '#FFF9EC',
            borderRadius: glRMed,
            borderColor: isGlass ? 'rgba(255,255,255,0.50)' : 'rgba(245,166,35,0.15)',
          }]}>
            <View style={[s.pointsIconBg, {
              backgroundColor: isDark ? '#3D350D' : isGlass ? 'rgba(255,255,255,0.50)' : '#FFEDB5',
              borderRadius: isGlass ? 20 : 24,
            }]}>
              <Text style={{ fontSize: 28 }}>⭐</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.pointsValue, { fontSize: isGlass ? 24 : 20 }]}>{points} {t('profile.points')}</Text>
              <Text style={[s.pointsSubtext, {
                color: isGlass ? '#9CA3AF' : colors.textSecondary,
                fontSize: isGlass ? 10 : 11,
                fontWeight: isGlass ? '700' : '400',
                letterSpacing: isGlass ? 0.5 : 0,
                textTransform: isGlass ? 'uppercase' : 'none',
              }]}>{t('profile.usableForSubscription')}</Text>
            </View>
            <Pressable style={[s.pointsDetailBtn, { borderRadius: isGlass ? 20 : 14 }]} onPress={() => router.push('/subscription')}>
              <LinearGradient colors={['#F5A623', '#E8920A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[s.pointsDetailGradient, {
                borderRadius: isGlass ? 20 : 14,
                paddingHorizontal: isGlass ? 22 : 18,
                paddingVertical: isGlass ? 12 : 9,
              }]}>
                <Text style={[s.pointsDetailText, { fontWeight: '800' }]}>{t('profile.details')}</Text>
              </LinearGradient>
            </Pressable>
          </NeuCard>

          {/* Stats Row */}
          <View style={s.statsRow}>
            <NeuCard style={[s.statItem, { borderRadius: glRMed, paddingVertical: isGlass ? 22 : 20 }]}>
              <Text style={{ fontSize: isGlass ? 28 : 22 }}>💚</Text>
              <Text style={[s.statValue, { color: '#4CAF50', fontSize: isGlass ? 28 : 26 }]}>{matches.length}</Text>
              <Text style={[s.statLabel, {
                color: isGlass ? '#9CA3AF' : colors.textSecondary,
                fontSize: isGlass ? 9 : 11,
                fontWeight: isGlass ? '800' : '500',
                letterSpacing: isGlass ? -0.3 : 0,
                textTransform: isGlass ? 'uppercase' : 'none',
              }]}>{t('profile.matches')}</Text>
            </NeuCard>
            <NeuCard style={[s.statItem, { borderRadius: glRMed, paddingVertical: isGlass ? 22 : 20 }]}>
              <Text style={{ fontSize: isGlass ? 28 : 22 }}>🎓</Text>
              <Text style={[s.statValue, { color: '#F97316', fontSize: isGlass ? 28 : 26 }]}>12</Text>
              <Text style={[s.statLabel, {
                color: isGlass ? '#9CA3AF' : colors.textSecondary,
                fontSize: isGlass ? 9 : 11,
                fontWeight: isGlass ? '800' : '500',
                letterSpacing: isGlass ? -0.3 : 0,
                textTransform: isGlass ? 'uppercase' : 'none',
              }]}>{t('profile.formations')}</Text>
            </NeuCard>
            <NeuCard style={[s.statItem, { borderRadius: glRMed, paddingVertical: isGlass ? 22 : 20 }]}>
              <Text style={{ fontSize: isGlass ? 28 : 22 }}>⭐</Text>
              <Text style={[s.statValue, { color: '#F5A623', fontSize: isGlass ? 28 : 26 }]}>{points}</Text>
              <Text style={[s.statLabel, {
                color: isGlass ? '#9CA3AF' : colors.textSecondary,
                fontSize: isGlass ? 9 : 11,
                fontWeight: isGlass ? '800' : '500',
                letterSpacing: isGlass ? -0.3 : 0,
                textTransform: isGlass ? 'uppercase' : 'none',
              }]}>{t('profile.points')}</Text>
            </NeuCard>
          </View>

          {/* Menu Section */}
          <NeuCard style={[s.menuSection, { borderRadius: glRMed }]}>
            {menuItems.map((item, index) => (
              <Pressable
                key={index}
                style={({ pressed }) => [
                  s.menuItem,
                  { borderBottomColor: isDark ? colors.borderLight : isGlass ? 'rgba(190,200,215,0.15)' : 'rgba(190,200,215,0.25)' },
                  index === menuItems.length - 1 && { borderBottomWidth: 0 },
                  pressed && { backgroundColor: isDark ? '#1A1F26' : isGlass ? 'rgba(200,210,225,0.20)' : 'rgba(210,218,228,0.4)' },
                ]}
                onPress={() => {
                  if (Platform.OS !== 'web') Haptics.selectionAsync();
                  router.push(item.route as any);
                }}
              >
                <View style={[s.menuIconBg, { backgroundColor: iconBgColor, borderRadius: glRSm }]}>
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
            <NeuCard style={[s.adminButton, { borderRadius: glRMed }]}>
              <Pressable style={s.adminButtonInner} onPress={() => router.push('/admin' as any)}>
                <MaterialIcons name="admin-panel-settings" size={20} color="#4CAF50" />
                <Text style={s.adminButtonText}>{t('profile.adminPanel')}</Text>
              </Pressable>
            </NeuCard>
          ) : null}

          <Pressable style={[s.logoutButton, { borderRadius: isGlass ? 28 : 22 }]} onPress={handleLogout}>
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
    paddingHorizontal: 28,
    marginTop: 12,
  },
  avatarGlow: { marginBottom: 4 },
  // Neumorphic avatar rings
  avatarOuterRing: {
    borderWidth: 3.5,
    borderRadius: 58,
    padding: 5,
  },
  avatarInnerGlow: {
    borderRadius: 50,
    padding: 3,
  },
  // Glass avatar: thick white border ring
  glassAvatarWrapper: {
    position: 'relative',
  },
  glassAvatarRing: {
    borderWidth: 6,
    borderColor: 'rgba(255,255,255,0.60)',
    borderRadius: 67,
    padding: 0,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.15, shadowRadius: 18 },
      android: { elevation: 8 },
      default: {},
    }),
  },
  onlineDot: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#4ADE80',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    ...Platform.select({
      ios: { shadowColor: '#4ADE80', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.5, shadowRadius: 6 },
      android: { elevation: 4 },
      default: {},
    }),
  },
  companyName: { fontWeight: '800', marginTop: 14, letterSpacing: -0.3 },
  companyType: { marginTop: 4 },
  tierBadge: {
    flexDirection: 'row' as const, alignItems: 'center' as const, marginTop: 16,
    paddingHorizontal: 20, paddingVertical: 9, borderWidth: 1.5, gap: 6,
  },
  tierBadgeText: { fontSize: 12, fontWeight: '700' },
  editProfileButton: {
    marginTop: 14, paddingHorizontal: 32, paddingVertical: 14, borderRadius: 22,
    borderWidth: 1, width: '100%', alignItems: 'center' as const,
  },
  editProfileText: { fontSize: 15 },
  pointsCard: {
    flexDirection: 'row' as const, alignItems: 'center' as const,
    padding: 20, marginTop: 16, gap: 14,
    borderWidth: 1,
  },
  pointsIconBg: { width: 52, height: 52, alignItems: 'center' as const, justifyContent: 'center' as const },
  pointsValue: { fontWeight: '800', color: '#F5A623' },
  pointsSubtext: { marginTop: 3 },
  pointsDetailBtn: { overflow: 'hidden' as const },
  pointsDetailGradient: {},
  pointsDetailText: { fontSize: 14, color: '#FFFFFF' },
  statsRow: { flexDirection: 'row' as const, gap: 12, marginTop: 16 },
  statItem: {
    flex: 1, alignItems: 'center' as const,
    paddingVertical: 20, gap: 4,
  },
  statValue: { fontWeight: '800' },
  statLabel: {},
  menuSection: { marginTop: 16 },
  menuItem: {
    flexDirection: 'row' as const, alignItems: 'center' as const,
    paddingVertical: 15, paddingHorizontal: 16, borderBottomWidth: 1, gap: 12,
  },
  menuIconBg: { width: 42, height: 42, alignItems: 'center' as const, justifyContent: 'center' as const },
  menuTextContainer: { flex: 1 },
  menuLabel: { fontSize: 15, fontWeight: '600' },
  menuSubtitle: { fontSize: 11, marginTop: 2 },
  logoutButton: {
    flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const,
    marginTop: 22, paddingVertical: 14,
    backgroundColor: 'rgba(239,68,68,0.07)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.15)', gap: 8,
  },
  logoutText: { fontSize: 14, fontWeight: '600', color: theme.error },
  adminButton: { marginTop: 16 },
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

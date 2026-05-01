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
  const { colors, isDark, isGlass, isDarkGlass, accent } = useTheme();
  const { t } = useLanguage();
  const { unreadCount } = useNotifications();

  const tierInfo = TIER_CONFIG[subscriptionTier] || TIER_CONFIG.premium;
  const displayName = profile?.full_name || profile?.company_name || user?.email?.split('@')[0] || 'Utilisateur';
  const displayInitials = displayName.substring(0, 1).toUpperCase();

  // Adaptive radii
  const cardR = isGlass ? 40 : 24;
  const cardRMed = isGlass ? 30 : 24;
  const statR = isGlass ? 25 : 20;
  const menuIconR = isGlass ? 16 : 14;

  // Glass color helpers
  const glassBorder = isDarkGlass ? 'rgba(255,255,255,0.06)' : isGlass ? 'rgba(190,200,215,0.15)' : 'rgba(190,200,215,0.25)';
  const glassPressBg = isDarkGlass ? 'rgba(255,255,255,0.05)' : isDark ? '#1A1F26' : isGlass ? 'rgba(200,210,225,0.20)' : 'rgba(210,218,228,0.4)';

  const menuItems = [
    { icon: 'calendar-month', label: t('menu.bookings'), subtitle: t('menu.bookingsSub'), route: '/booking' },
    { icon: 'settings', label: t('menu.settings'), subtitle: t('menu.settingsSub'), route: '/settings' },
    { icon: 'notifications', label: t('menu.notifications'), subtitle: t('menu.notificationsSub'), route: '/notifications', badge: unreadCount },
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

  const bottomPad = isGlass ? insets.bottom + 120 : insets.bottom + 28;

  return (
    <GradientBackground>
    <SafeAreaView edges={['top']} style={s.container}>
      <WeecoLabBanner />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: bottomPad, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={responsive.isDesktop ? s.desktopWrapper : undefined}>

          {/* ── Profile Header Card ── */}
          <NeuCard style={[s.profileHeader, { borderRadius: cardR }]} elevated>
            {/* Avatar */}
            <View style={s.avatarArea}>
              {isGlass ? (
                <View style={s.glassAvatarWrapper}>
                  <View style={[s.glassAvatarRing, isDarkGlass && s.darkGlassAvatarRing]}>
                    <Avatar initial={displayInitials} color={accent.primary} size={96} fontSize={38} name={displayName} />
                  </View>
                  <View style={[s.onlineDot, isDarkGlass && { borderColor: '#1e1e1e' }]} />
                </View>
              ) : (
                <View style={[s.neuAvatarRing, {
                  borderColor: accent.primary + '60',
                  backgroundColor: accent.primary + '15',
                }]}>
                  <Avatar initial={displayInitials} color={accent.primary} size={82} fontSize={32} name={displayName} />
                </View>
              )}
            </View>

            <Text style={[s.displayName, { color: colors.textPrimary }]} numberOfLines={1}>{displayName}</Text>
            <Text style={[s.email, { color: colors.textSecondary }]} numberOfLines={1}>{user?.email}</Text>

            {/* Tier badge */}
            <Pressable
              style={[s.tierBadge, {
                borderColor: tierInfo.color + '40',
                backgroundColor: isDarkGlass ? tierInfo.color + '15' : isDark ? tierInfo.color + '15' : isGlass ? 'rgba(255,237,213,0.55)' : tierInfo.color + '0C',
                borderRadius: 24,
              }]}
              onPress={() => router.push('/subscription')}
            >
              <Ionicons name={tierInfo.icon as any} size={14} color={tierInfo.color} />
              <Text style={[s.tierText, { color: tierInfo.color }]}>{t('profile.plan')} {tierInfo.label}</Text>
              <Ionicons name="chevron-forward" size={13} color={tierInfo.color} />
            </Pressable>

            {/* Edit profile button */}
            <Pressable
              style={[s.editBtn, {
                backgroundColor: isDarkGlass ? 'rgba(255,255,255,0.08)' : isDark ? '#21262D' : isGlass ? 'rgba(255,255,255,0.80)' : '#E0E6EE',
                borderColor: isDarkGlass ? 'rgba(255,255,255,0.10)' : isDark ? '#2D333B' : isGlass ? 'rgba(255,255,255,0.60)' : 'rgba(200,210,225,0.4)',
                borderRadius: 22,
              }]}
              onPress={() => router.push('/edit-profile' as any)}
            >
              <Text style={[s.editBtnText, { color: colors.textPrimary }]}>{t('profile.editProfile')}</Text>
            </Pressable>
          </NeuCard>

          {/* ── Points Card ── */}
          <NeuCard style={[s.pointsCard, {
            backgroundColor: isDarkGlass ? 'rgba(40,32,10,0.50)' : isDark ? '#1C1A10' : isGlass ? 'rgba(255,255,255,0.45)' : '#FFF9EC',
            borderRadius: cardRMed,
            borderColor: isDarkGlass ? 'rgba(245,166,35,0.12)' : isGlass ? 'rgba(255,255,255,0.50)' : 'rgba(245,166,35,0.15)',
          }]}>
            <View style={s.pointsLeft}>
              <Text style={{ fontSize: 24 }}>⭐</Text>
              <View style={{ flex: 1 }}>
                <Text style={s.pointsValue}>{points} {t('profile.points')}</Text>
                <Text style={[s.pointsSub, { color: colors.textSecondary }]} numberOfLines={1}>
                  {t('profile.usableForSubscription')}
                </Text>
              </View>
            </View>
            <Pressable style={{ borderRadius: 16, overflow: 'hidden' }} onPress={() => router.push('/subscription')}>
              <LinearGradient
                colors={['#F5A623', '#E8920A']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={s.detailsBtn}
              >
                <Text style={s.detailsBtnText}>{t('profile.details')}</Text>
              </LinearGradient>
            </Pressable>
          </NeuCard>

          {/* ── Stats Row ── */}
          <View style={s.statsRow}>
            {[
              { emoji: '💚', value: matches.length, label: t('profile.matches'), color: accent.primary },
              { emoji: '🎓', value: 12, label: t('profile.formations'), color: '#F97316' },
              { emoji: '⭐', value: points, label: t('profile.points'), color: '#F5A623' },
            ].map((stat, i) => (
              <NeuCard key={i} style={[s.statCard, { borderRadius: statR }]}>
                <Text style={{ fontSize: 22, marginBottom: 2 }}>{stat.emoji}</Text>
                <Text style={[s.statValue, { color: stat.color }]}>{stat.value}</Text>
                <Text style={[s.statLabel, { color: colors.textSecondary }]} numberOfLines={1}>
                  {stat.label}
                </Text>
              </NeuCard>
            ))}
          </View>

          {/* ── Menu Section ── */}
          <NeuCard style={[s.menuCard, { borderRadius: cardRMed }]}>
            {menuItems.map((item, index) => (
              <Pressable
                key={index}
                style={({ pressed }) => [
                  s.menuRow,
                  { borderBottomColor: glassBorder },
                  index === menuItems.length - 1 && { borderBottomWidth: 0 },
                  pressed && { backgroundColor: glassPressBg },
                ]}
                onPress={() => {
                  if (Platform.OS !== 'web') Haptics.selectionAsync();
                  router.push(item.route as any);
                }}
              >
                <View style={[s.menuIcon, {
                  backgroundColor: isDarkGlass ? accent.glow : isDark ? accent.dark + '20' : isGlass ? accent.primary + '12' : accent.light + '30',
                  borderRadius: menuIconR,
                }]}>
                  <MaterialIcons name={item.icon as any} size={20} color={accent.primary} />
                </View>
                <View style={s.menuText}>
                  <Text style={[s.menuLabel, { color: colors.textPrimary }]} numberOfLines={1}>{item.label}</Text>
                  <Text style={[s.menuSub, { color: colors.textTertiary }]} numberOfLines={1}>{item.subtitle}</Text>
                </View>
                {(item as any).badge > 0 ? (
                  <View style={s.badge}>
                    <Text style={s.badgeText}>{(item as any).badge > 99 ? '99+' : (item as any).badge}</Text>
                  </View>
                ) : null}
                <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
              </Pressable>
            ))}
          </NeuCard>

          {/* Quick links row */}
          <View style={s.quickLinks}>
            <Pressable
              style={({ pressed }) => [s.quickLink, pressed && { opacity: 0.7 }]}
              onPress={() => router.push('/(tabs)/posts' as any)}
            >
              <NeuCard style={[s.quickLinkInner, { borderRadius: 20 }]}>
                <Ionicons name="document-text" size={20} color="#4CAF50" />
                <Text style={[s.quickLinkText, { color: colors.textPrimary }]}>{t('tab.posts')}</Text>
              </NeuCard>
            </Pressable>
            <Pressable
              style={({ pressed }) => [s.quickLink, pressed && { opacity: 0.7 }]}
              onPress={() => router.push('/(tabs)/games' as any)}
            >
              <NeuCard style={[s.quickLinkInner, { borderRadius: 20 }]}>
                <Ionicons name="game-controller" size={20} color="#7C3AED" />
                <Text style={[s.quickLinkText, { color: colors.textPrimary }]}>{t('tab.brainGym')}</Text>
              </NeuCard>
            </Pressable>
            {profile?.role === 'admin' ? (
              <Pressable
                style={({ pressed }) => [s.quickLink, pressed && { opacity: 0.7 }]}
                onPress={() => router.push('/admin' as any)}
              >
                <NeuCard style={[s.quickLinkInner, { borderRadius: 20 }]}>
                  <MaterialIcons name="admin-panel-settings" size={20} color="#F97316" />
                  <Text style={[s.quickLinkText, { color: colors.textPrimary }]}>Admin</Text>
                </NeuCard>
              </Pressable>
            ) : null}
          </View>

          {/* Logout */}
          <Pressable style={[s.logoutBtn, {
            borderRadius: isGlass ? 24 : 20,
            backgroundColor: isDarkGlass ? 'rgba(239,68,68,0.10)' : 'rgba(239,68,68,0.07)',
            borderColor: isDarkGlass ? 'rgba(239,68,68,0.18)' : 'rgba(239,68,68,0.15)',
          }]} onPress={handleLogout}>
            <MaterialIcons name="logout" size={17} color={theme.error} />
            <Text style={s.logoutText}>{t('profile.logout')}</Text>
          </Pressable>

          <Text style={[s.version, { color: colors.textTertiary }]}>{t('profile.version')}</Text>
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
    paddingTop: 24,
    paddingBottom: 20,
    paddingHorizontal: 24,
    marginTop: 10,
  },
  avatarArea: { marginBottom: 8 },
  neuAvatarRing: { borderWidth: 3, borderRadius: 52, padding: 4 },
  glassAvatarWrapper: { position: 'relative' as const },
  glassAvatarRing: {
    borderWidth: 5,
    borderColor: 'rgba(255,255,255,0.60)',
    borderRadius: 58,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 14 },
      android: { elevation: 6 },
      default: {},
    }),
  },
  darkGlassAvatarRing: {
    borderColor: 'rgba(255,255,255,0.15)',
    ...Platform.select({
      ios: { shadowOpacity: 0.30, shadowRadius: 20 },
      default: {},
    }),
  },
  onlineDot: {
    position: 'absolute' as const,
    bottom: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#4ADE80',
    borderWidth: 3,
    borderColor: '#FFF',
  },
  displayName: { fontSize: 22, fontWeight: '800', letterSpacing: -0.3, marginTop: 8 },
  email: { fontSize: 13, marginTop: 3 },
  tierBadge: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    marginTop: 14,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderWidth: 1.5,
    gap: 5,
  },
  tierText: { fontSize: 12, fontWeight: '700' },
  editBtn: {
    marginTop: 14,
    paddingVertical: 13,
    borderRadius: 22,
    borderWidth: 1,
    width: '100%' as const,
    alignItems: 'center' as const,
  },
  editBtnText: { fontSize: 15, fontWeight: '700' },

  pointsCard: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    padding: 18,
    marginTop: 16,
    borderWidth: 1,
  },
  pointsLeft: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    flex: 1,
    gap: 12,
    marginRight: 12,
  },
  pointsValue: { fontSize: 20, fontWeight: '800', color: '#F5A623' },
  pointsSub: { fontSize: 10, fontWeight: '600', textTransform: 'uppercase' as const, marginTop: 2, letterSpacing: 0.3 },
  detailsBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 16 },
  detailsBtnText: { fontSize: 13, fontWeight: '800', color: '#FFF' },

  statsRow: { flexDirection: 'row' as const, gap: 10, marginTop: 16 },
  statCard: { flex: 1, alignItems: 'center' as const, paddingVertical: 16, paddingHorizontal: 6 },
  statValue: { fontSize: 20, fontWeight: '800', marginTop: 2 },
  statLabel: {
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase' as const,
    marginTop: 3,
    textAlign: 'center' as const,
  },

  menuCard: { marginTop: 16 },
  menuRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    gap: 12,
  },
  menuIcon: { width: 40, height: 40, alignItems: 'center' as const, justifyContent: 'center' as const },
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

  quickLinks: { flexDirection: 'row' as const, gap: 10, marginTop: 16 },
  quickLink: { flex: 1 },
  quickLinkInner: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingVertical: 14,
    gap: 8,
  },
  quickLinkText: { fontSize: 12, fontWeight: '600' },

  logoutBtn: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    marginTop: 20,
    paddingVertical: 13,
    borderWidth: 1,
    gap: 8,
  },
  logoutText: { fontSize: 14, fontWeight: '600', color: theme.error },
  version: { textAlign: 'center' as const, fontSize: 12, marginTop: 18, marginBottom: 8 },
});

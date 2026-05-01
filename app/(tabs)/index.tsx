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
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 28, paddingHorizontal: 20 }} showsVerticalScrollIndicator={false}>
          <View style={responsive.isDesktop ? s.desktopWrapper : undefined}>

            {/* Profile Header */}
            <NeuCard style={s.profileHeader} elevated>
              <View style={s.avatarArea}>
                <Avatar initial={displayInitials} color="#86C540" size={90} fontSize={36} name={displayName} />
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

              {/* Edit Profile Button — simple styled */}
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

            {/* Stats Row */}
            <View style={s.statsRow}>
              {[
                { emoji: '💚', value: matches.length, label: t('profile.matches'), color: '#86C540' },
                { emoji: '🎓', value: 12, label: t('profile.formations'), color: '#F97316' },
                { emoji: '⭐', value: points, label: t('profile.points'), color: '#F5A623' },
              ].map((stat, i) => (
                <NeuCard key={i} style={s.statCard}>
                  <Text style={{ fontSize: 20, marginBottom: 2 }}>{stat.emoji}</Text>
                  <Text style={[s.statValue, { color: stat.color }]}>{stat.value}</Text>
                  <Text style={[s.statLabel, { color: colors.textSecondary }]} numberOfLines={1}>{stat.label}</Text>
                </NeuCard>
              ))}
            </View>

            {/* Points Banner */}
            <NeuCard style={s.pointsCard}>
              <View style={s.pointsLeft}>
                <Text style={{ fontSize: 22 }}>⭐</Text>
                <View style={{ flex: 1 }}>
                  <Text style={s.pointsValue}>{points} {t('profile.points')}</Text>
                  <Text style={[s.pointsSub, { color: colors.textSecondary }]} numberOfLines={1}>{t('profile.usableForSubscription')}</Text>
                </View>
              </View>
              <Pressable style={{ borderRadius: 999, overflow: 'hidden' }} onPress={() => router.push('/subscription')}>
                <LinearGradient colors={['#F5A623', '#E8920A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.detailsBtn}>
                  <Text style={s.detailsBtnText}>{t('profile.details')}</Text>
                </LinearGradient>
              </Pressable>
            </NeuCard>

            {/* Menu */}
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

            {/* Quick links */}
            <View style={s.quickLinks}>
              <Pressable style={({ pressed }) => [s.quickLink, pressed && { opacity: 0.7 }]} onPress={() => router.push('/(tabs)/posts' as any)}>
                <NeuCard style={s.quickLinkInner}>
                  <Ionicons name="document-text" size={20} color="#86C540" />
                  <Text style={[s.quickLinkText, { color: colors.textPrimary }]}>{t('tab.posts')}</Text>
                </NeuCard>
              </Pressable>
              <Pressable style={({ pressed }) => [s.quickLink, pressed && { opacity: 0.7 }]} onPress={() => router.push('/(tabs)/games' as any)}>
                <NeuCard style={s.quickLinkInner}>
                  <Ionicons name="game-controller" size={20} color="#7C3AED" />
                  <Text style={[s.quickLinkText, { color: colors.textPrimary }]}>{t('tab.brainGym')}</Text>
                </NeuCard>
              </Pressable>
              {profile?.role === 'admin' ? (
                <Pressable style={({ pressed }) => [s.quickLink, pressed && { opacity: 0.7 }]} onPress={() => router.push('/admin' as any)}>
                  <NeuCard style={s.quickLinkInner}>
                    <MaterialIcons name="admin-panel-settings" size={20} color="#F97316" />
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
          </View>
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  desktopWrapper: { maxWidth: 960, width: '100%', alignSelf: 'center' as const },
  profileHeader: { alignItems: 'center' as const, marginTop: 10, paddingVertical: 26, paddingHorizontal: 22 },
  avatarArea: { marginBottom: 8 },
  displayName: { fontSize: 22, fontWeight: '800', letterSpacing: -0.3, marginTop: 6 },
  email: { fontSize: 13, marginTop: 3 },
  tierBadge: { flexDirection: 'row' as const, alignItems: 'center' as const, marginTop: 14, paddingHorizontal: 18, paddingVertical: 8, borderWidth: 1.5, borderRadius: 999, gap: 5 },
  tierText: { fontSize: 12, fontWeight: '700' },
  editBtn: { marginTop: 18, borderRadius: 14, overflow: 'hidden' },
  editBtnGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 28, borderRadius: 14, gap: 8 },
  editBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  statsRow: { flexDirection: 'row' as const, gap: 10, marginTop: 16 },
  statCard: { flex: 1, alignItems: 'center' as const, paddingVertical: 16, paddingHorizontal: 6 },
  statValue: { fontSize: 20, fontWeight: '800', marginTop: 2 },
  statLabel: { fontSize: 9, fontWeight: '700', textTransform: 'uppercase' as const, marginTop: 3, textAlign: 'center' as const },
  pointsCard: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const, padding: 18, marginTop: 16 },
  pointsLeft: { flexDirection: 'row' as const, alignItems: 'center' as const, flex: 1, gap: 12, marginRight: 12 },
  pointsValue: { fontSize: 20, fontWeight: '800', color: '#F5A623' },
  pointsSub: { fontSize: 10, fontWeight: '600', textTransform: 'uppercase' as const, marginTop: 2, letterSpacing: 0.3 },
  detailsBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 999 },
  detailsBtnText: { fontSize: 13, fontWeight: '800', color: '#FFF' },
  menuCard: { marginTop: 16 },
  menuRow: { flexDirection: 'row' as const, alignItems: 'center' as const, paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: 'transparent', gap: 12 },
  menuIcon: { width: 40, height: 40, borderRadius: Radius.input, alignItems: 'center' as const, justifyContent: 'center' as const },
  menuText: { flex: 1 },
  menuLabel: { fontSize: 14, fontWeight: '600' },
  menuSub: { fontSize: 11, marginTop: 1 },
  badge: { backgroundColor: '#EF4444', minWidth: 20, height: 20, borderRadius: 10, alignItems: 'center' as const, justifyContent: 'center' as const, paddingHorizontal: 5, marginRight: 4 },
  badgeText: { fontSize: 10, fontWeight: '700', color: '#FFF' },
  quickLinks: { flexDirection: 'row' as const, gap: 10, marginTop: 16 },
  quickLink: { flex: 1 },
  quickLinkInner: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, paddingVertical: 14, gap: 8 },
  quickLinkText: { fontSize: 12, fontWeight: '600' },
  logoutBtn: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, marginTop: 20, paddingVertical: 13, borderWidth: 1, borderRadius: Radius.card, gap: 8 },
  logoutText: { fontSize: 14, fontWeight: '600', color: theme.error },
  version: { textAlign: 'center' as const, fontSize: 12, marginTop: 18, marginBottom: 8 },
});

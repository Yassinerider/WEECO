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

const TIER_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  essential: { label: 'Essentiel', color: '#94A3B8', icon: 'shield-outline' },
  premium: { label: 'Premium', color: '#F59E0B', icon: 'star' },
  elite: { label: 'Elite', color: '#7C3AED', icon: 'diamond' },
  starter: { label: 'Starter', color: '#94A3B8', icon: 'shield-outline' },
  pro: { label: 'Pro', color: '#F59E0B', icon: 'star' },
  expert: { label: 'Expert', color: '#7C3AED', icon: 'diamond' },
};

const menuItems = [
  { icon: 'calendar-month', label: 'Reservations', subtitle: 'Trouver et reserver un lieu', route: '/booking' },
  { icon: 'settings', label: 'Parametres', subtitle: 'Compte, langue, theme', route: '/settings' },
  { icon: 'notifications', label: 'Notifications', subtitle: 'Gerer les alertes', route: '/notifications-settings' },
  { icon: 'shield', label: 'Confidentialite', subtitle: 'Donnees et securite', route: '/privacy' },
  { icon: 'help-outline', label: 'Aide & Support', subtitle: 'FAQ, contact', route: '/help' },
];

export default function ProfilScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { matches, subscriptionTier, points } = useApp();
  const { showAlert } = useAlert();
  const { logout, user } = useAuth();
  const { profile, profileLoading } = useUserProfile();
  const responsive = useResponsive();

  const tierInfo = TIER_CONFIG[subscriptionTier] || TIER_CONFIG.premium;

  const displayName = profile?.full_name || profile?.company_name || user?.email?.split('@')[0] || 'Utilisateur';
  const displayInitials = displayName.substring(0, 1).toUpperCase();
  const roleLabel = profile?.role === 'trainer' ? 'Formateur' : 'Entreprise';

  const handleLogout = () => {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    showAlert(
      'Se deconnecter',
      'Etes-vous sur de vouloir vous deconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Deconnexion',
          style: 'destructive',
          onPress: async () => {
            const { error } = await logout();
            if (error) showAlert('Erreur', error);
          },
        },
      ]
    );
  };

  if (profileLoading) {
    return (
      <SafeAreaView edges={['top']} style={styles.container}>
        <WeecoLabBanner />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <WeecoLabBanner />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={responsive.isDesktop ? styles.desktopWrapper : undefined}>
          {/* Profile Header */}
          <View style={styles.profileHeader}>
            <View style={styles.profileAvatarRing}>
              <Avatar initial={displayInitials} color={theme.primary} size={88} fontSize={32} name={displayName} />
            </View>
            <Text style={styles.companyName}>{displayName}</Text>
            <Text style={styles.companyType}>{roleLabel}  {user?.email}</Text>

            {/* Tier Badge */}
            <Pressable
              style={[styles.tierBadge, { borderColor: tierInfo.color + '60' }]}
              onPress={() => router.push('/subscription')}
            >
              <Ionicons name={tierInfo.icon as any} size={16} color={tierInfo.color} />
              <Text style={[styles.tierBadgeText, { color: tierInfo.color }]}>Plan {tierInfo.label}</Text>
              <Ionicons name="chevron-forward" size={14} color={tierInfo.color} />
            </Pressable>

            <Pressable style={styles.editProfileButton}>
              <Text style={styles.editProfileText}>Modifier le profil</Text>
            </Pressable>
          </View>

          {/* Points Card */}
          <View style={[styles.pointsCard, { marginHorizontal: responsive.horizontalPadding }]}>
            <View style={styles.pointsIconBg}>
              <Ionicons name="star" size={24} color={theme.gold} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.pointsValue}>{points} points</Text>
              <Text style={styles.pointsSubtext}>Utilisables pour votre abonnement</Text>
            </View>
            <Pressable style={styles.pointsDetailBtn} onPress={() => router.push('/subscription')}>
              <Text style={styles.pointsDetailText}>Details</Text>
            </Pressable>
          </View>

          {/* Quick Stats */}
          <View style={[styles.statsRow, { marginHorizontal: responsive.horizontalPadding }]}>
            <View style={styles.statItem}>
              <Ionicons name="heart" size={20} color={theme.primary} />
              <Text style={[styles.statValue, { color: theme.primary }]}>{matches.length}</Text>
              <Text style={styles.statLabel}>Matches</Text>
            </View>
            <View style={styles.statItem}>
              <MaterialIcons name="school" size={20} color={theme.accent} />
              <Text style={[styles.statValue, { color: theme.accent }]}>12</Text>
              <Text style={styles.statLabel}>Formations</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="star" size={20} color={theme.gold} />
              <Text style={[styles.statValue, { color: theme.gold }]}>{points}</Text>
              <Text style={styles.statLabel}>Points</Text>
            </View>
          </View>

          {/* Menu */}
          <View style={[styles.menuSection, { marginHorizontal: responsive.horizontalPadding }]}>
            {menuItems.map((item, index) => (
              <Pressable
                key={index}
                style={({ pressed }) => [styles.menuItem, pressed && { backgroundColor: theme.surfaceTinted }]}
                onPress={() => {
                  if (Platform.OS !== 'web') Haptics.selectionAsync();
                  router.push(item.route as any);
                }}
              >
                <View style={styles.menuIconBg}>
                  <MaterialIcons name={item.icon as any} size={22} color={theme.primary} />
                </View>
                <View style={styles.menuTextContainer}>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} />
              </Pressable>
            ))}
          </View>

          {/* Admin Panel - visible for admin role */}
          {profile?.role === 'admin' ? (
            <Pressable
              style={[styles.adminButton, { marginHorizontal: responsive.horizontalPadding }]}
              onPress={() => router.push('/admin' as any)}
            >
              <MaterialIcons name="admin-panel-settings" size={20} color={theme.primary} />
              <Text style={styles.adminButtonText}>Panneau Admin</Text>
            </Pressable>
          ) : null}

          {/* Logout */}
          <Pressable style={[styles.logoutButton, { marginHorizontal: responsive.horizontalPadding }]} onPress={handleLogout}>
            <MaterialIcons name="logout" size={20} color={theme.error} />
            <Text style={styles.logoutText}>Se deconnecter</Text>
          </Pressable>

          <Text style={styles.versionText}>WEECO LAB v1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  desktopWrapper: { maxWidth: 960, width: '100%', alignSelf: 'center' as const },
  profileHeader: { alignItems: 'center' as const, paddingTop: 24, paddingBottom: 20, backgroundColor: theme.surface, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, ...StyleSheet.flatten(theme.shadows.card) },
  profileAvatarRing: { borderWidth: 3, borderColor: theme.primary + '30', borderRadius: 50, padding: 3 },
  companyName: { fontSize: 22, fontWeight: '700', color: theme.textPrimary, marginTop: 14 },
  companyType: { fontSize: 14, color: theme.textSecondary, marginTop: 2 },
  tierBadge: { flexDirection: 'row' as const, alignItems: 'center' as const, marginTop: 10, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1.5, gap: 6, backgroundColor: theme.surface },
  tierBadgeText: { fontSize: 13, fontWeight: '700' },
  editProfileButton: { marginTop: 12, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: theme.border, backgroundColor: theme.surfaceTinted },
  editProfileText: { fontSize: 14, fontWeight: '600', color: theme.textPrimary },
  pointsCard: { flexDirection: 'row' as const, alignItems: 'center' as const, backgroundColor: '#FFFBEB', borderRadius: 16, padding: 16, marginTop: 16, marginBottom: 16, gap: 12, borderWidth: 1, borderColor: theme.gold + '25', ...theme.shadows.card },
  pointsIconBg: { width: 48, height: 48, borderRadius: 24, backgroundColor: theme.gold + '15', alignItems: 'center' as const, justifyContent: 'center' as const },
  pointsValue: { fontSize: 18, fontWeight: '700', color: theme.gold },
  pointsSubtext: { fontSize: 12, color: theme.textSecondary, marginTop: 2 },
  pointsDetailBtn: { backgroundColor: theme.gold, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  pointsDetailText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  statsRow: { flexDirection: 'row' as const, gap: 10, marginBottom: 16 },
  statItem: { flex: 1, alignItems: 'center' as const, borderRadius: 16, paddingVertical: 16, gap: 4, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, ...theme.shadows.card },
  statValue: { fontSize: 24, fontWeight: '700' },
  statLabel: { fontSize: 12, fontWeight: '500', color: theme.textSecondary },
  menuSection: { backgroundColor: theme.surface, borderRadius: 16, overflow: 'hidden' as const, borderWidth: 1, borderColor: theme.border, ...theme.shadows.card },
  menuItem: { flexDirection: 'row' as const, alignItems: 'center' as const, paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: theme.borderLight },
  menuIconBg: { width: 40, height: 40, borderRadius: 12, backgroundColor: theme.surfaceTinted, alignItems: 'center' as const, justifyContent: 'center' as const },
  menuTextContainer: { flex: 1, marginLeft: 12 },
  menuLabel: { fontSize: 15, fontWeight: '600', color: theme.textPrimary },
  menuSubtitle: { fontSize: 12, color: theme.textTertiary, marginTop: 1 },
  logoutButton: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, marginTop: 24, paddingVertical: 14, borderRadius: 14, backgroundColor: theme.error + '10', borderWidth: 1, borderColor: theme.error + '25', gap: 8 },
  logoutText: { fontSize: 15, fontWeight: '600', color: theme.error },
  adminButton: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, marginTop: 16, paddingVertical: 14, borderRadius: 14, backgroundColor: theme.primary + '10', borderWidth: 1, borderColor: theme.primary + '25', gap: 8 },
  adminButtonText: { fontSize: 15, fontWeight: '600', color: theme.primary },
  versionText: { textAlign: 'center' as const, fontSize: 12, color: theme.textTertiary, marginTop: 20 },
});

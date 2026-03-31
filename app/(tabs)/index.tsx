import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { theme } from '../../constants/theme';
import { useApp } from '../../contexts/AppContext';
import { useResponsive } from '../../hooks/useResponsive';
import { useAlert, useAuth } from '../../template';
import { useUserProfile } from '../../hooks/useUserProfile';
import { Avatar } from '../../components/ui/Avatar';

const TIER_CONFIG: Record<string, { label: string; color: string; bg: string; icon: string }> = {
  essential: { label: 'Essentiel', color: '#94A3B8', bg: '#F1F5F9', icon: 'shield-outline' },
  premium: { label: 'Premium', color: '#D97706', bg: '#FFFBEB', icon: 'star' },
  elite: { label: 'Elite', color: '#7C3AED', bg: '#F5F3FF', icon: 'diamond' },
  starter: { label: 'Starter', color: '#94A3B8', bg: '#F1F5F9', icon: 'shield-outline' },
  pro: { label: 'Pro', color: '#D97706', bg: '#FFFBEB', icon: 'star' },
  expert: { label: 'Expert', color: '#7C3AED', bg: '#F5F3FF', icon: 'diamond' },
};

const menuItems = [
  { icon: 'settings', label: 'Parametres', subtitle: 'Compte, langue, theme' },
  { icon: 'notifications', label: 'Notifications', subtitle: 'Gerer les alertes' },
  { icon: 'shield', label: 'Confidentialite', subtitle: 'Donnees et securite' },
  { icon: 'help-outline', label: 'Aide & Support', subtitle: 'FAQ, contact' },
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
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={responsive.isDesktop ? styles.desktopWrapper : undefined}>
          {/* Profile Header */}
          <View style={styles.profileHeader}>
            <Avatar initial={displayInitials} color={theme.primary} size={88} fontSize={32} />
            <Text style={styles.companyName}>{displayName}</Text>
            <Text style={styles.companyType}>{roleLabel}  {user?.email}</Text>

            {/* Tier Badge */}
            <Pressable
              style={[styles.tierBadge, { backgroundColor: tierInfo.bg, borderColor: tierInfo.color }]}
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
              <Text style={styles.statValue}>{matches.length}</Text>
              <Text style={styles.statLabel}>Matches</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>12</Text>
              <Text style={styles.statLabel}>Formations</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{points}</Text>
              <Text style={styles.statLabel}>Points</Text>
            </View>
          </View>

          {/* Menu */}
          <View style={[styles.menuSection, { marginHorizontal: responsive.horizontalPadding }]}>
            {menuItems.map((item, index) => (
              <Pressable key={index} style={styles.menuItem}>
                <View style={[styles.menuIconBg, { backgroundColor: theme.backgroundSecondary }]}>
                  <MaterialIcons name={item.icon as any} size={22} color={theme.textSecondary} />
                </View>
                <View style={styles.menuTextContainer}>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} />
              </Pressable>
            ))}
          </View>

          {/* Logout */}
          <Pressable style={[styles.logoutButton, { marginHorizontal: responsive.horizontalPadding }]} onPress={handleLogout}>
            <MaterialIcons name="logout" size={20} color={theme.error} />
            <Text style={styles.logoutText}>Se deconnecter</Text>
          </Pressable>

          <Text style={styles.versionText}>WEECO v1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  desktopWrapper: { maxWidth: 960, width: '100%', alignSelf: 'center' as const },
  profileHeader: { alignItems: 'center' as const, paddingTop: 16, paddingBottom: 20 },
  companyName: { fontSize: 22, fontWeight: '700', color: theme.textPrimary, marginTop: 14 },
  companyType: { fontSize: 14, color: theme.textSecondary, marginTop: 2 },
  tierBadge: { flexDirection: 'row' as const, alignItems: 'center' as const, marginTop: 10, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1.5, gap: 6 },
  tierBadgeText: { fontSize: 13, fontWeight: '700' },
  editProfileButton: { marginTop: 12, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: theme.primary },
  editProfileText: { fontSize: 14, fontWeight: '600', color: theme.primary },
  pointsCard: { flexDirection: 'row' as const, alignItems: 'center' as const, backgroundColor: '#FFFBEB', borderRadius: 16, padding: 16, marginBottom: 16, gap: 12 },
  pointsIconBg: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#FEF3C7', alignItems: 'center' as const, justifyContent: 'center' as const },
  pointsValue: { fontSize: 18, fontWeight: '700', color: theme.textPrimary },
  pointsSubtext: { fontSize: 12, color: theme.textSecondary, marginTop: 2 },
  pointsDetailBtn: { backgroundColor: theme.gold, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  pointsDetailText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  statsRow: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-around' as const, backgroundColor: theme.backgroundSecondary, borderRadius: 16, paddingVertical: 18, marginBottom: 16 },
  statItem: { alignItems: 'center' as const, flex: 1 },
  statValue: { fontSize: 24, fontWeight: '700', color: theme.textPrimary },
  statLabel: { fontSize: 12, fontWeight: '500', color: theme.textSecondary, marginTop: 2 },
  statDivider: { width: 1, height: 36, backgroundColor: theme.border },
  menuSection: { backgroundColor: theme.surface, borderRadius: 16, overflow: 'hidden' as const, ...theme.shadows.card },
  menuItem: { flexDirection: 'row' as const, alignItems: 'center' as const, paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: theme.borderLight },
  menuIconBg: { width: 40, height: 40, borderRadius: 12, alignItems: 'center' as const, justifyContent: 'center' as const },
  menuTextContainer: { flex: 1, marginLeft: 12 },
  menuLabel: { fontSize: 15, fontWeight: '600', color: theme.textPrimary },
  menuSubtitle: { fontSize: 12, color: theme.textTertiary, marginTop: 1 },
  logoutButton: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, marginTop: 24, paddingVertical: 14, borderRadius: 14, backgroundColor: theme.error + '08', gap: 8 },
  logoutText: { fontSize: 15, fontWeight: '600', color: theme.error },
  versionText: { textAlign: 'center' as const, fontSize: 12, color: theme.textTertiary, marginTop: 20 },
});

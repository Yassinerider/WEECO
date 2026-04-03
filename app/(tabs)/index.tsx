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

const TIER_CONFIG: Record<string, { label: string; color: string; bg: string; icon: string }> = {
  essential: { label: 'Essentiel', color: '#94A3B8', bg: '#1E293B', icon: 'shield-outline' },
  premium: { label: 'Premium', color: '#F59E0B', bg: '#422006', icon: 'star' },
  elite: { label: 'Elite', color: '#A78BFA', bg: '#2E1065', icon: 'diamond' },
  starter: { label: 'Starter', color: '#94A3B8', bg: '#1E293B', icon: 'shield-outline' },
  pro: { label: 'Pro', color: '#F59E0B', bg: '#422006', icon: 'star' },
  expert: { label: 'Expert', color: '#A78BFA', bg: '#2E1065', icon: 'diamond' },
};

const menuItems = [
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
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={theme.primaryLime} />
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
          {/* Gradient Profile Header */}
          <LinearGradient
            colors={[theme.darkGradientStart, theme.darkGradientMid, theme.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.profileHeaderGradient}
          >
            <View style={styles.profileAvatarRing}>
              <Avatar initial={displayInitials} color={theme.primary} size={88} fontSize={32} textColor="#FFFFFF" name={displayName} />
            </View>
            <Text style={styles.companyName}>{displayName}</Text>
            <Text style={styles.companyType}>{roleLabel}  {user?.email}</Text>

            {/* Tier Badge */}
            <Pressable
              style={[styles.tierBadge, { backgroundColor: 'rgba(168,216,67,0.2)', borderColor: theme.primaryLime + '60' }]}
              onPress={() => router.push('/subscription')}
            >
              <Ionicons name={tierInfo.icon as any} size={16} color={theme.primaryLime} />
              <Text style={[styles.tierBadgeText, { color: theme.primaryLime }]}>Plan {tierInfo.label}</Text>
              <Ionicons name="chevron-forward" size={14} color={theme.primaryLime} />
            </Pressable>

            <Pressable style={styles.editProfileButton}>
              <Text style={styles.editProfileText}>Modifier le profil</Text>
            </Pressable>
          </LinearGradient>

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
              <Ionicons name="heart" size={20} color={theme.primaryLime} />
              <Text style={[styles.statValue, { color: theme.primaryLime }]}>{matches.length}</Text>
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
                style={({ pressed }) => [styles.menuItem, pressed && { backgroundColor: theme.backgroundTertiary }]}
                onPress={() => {
                  if (Platform.OS !== 'web') Haptics.selectionAsync();
                  router.push(item.route as any);
                }}
              >
                <View style={styles.menuIconBg}>
                  <MaterialIcons name={item.icon as any} size={22} color={theme.primaryLime} />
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

          <Text style={styles.versionText}>WEECO LAB v1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  desktopWrapper: { maxWidth: 960, width: '100%', alignSelf: 'center' as const },
  profileHeaderGradient: { alignItems: 'center' as const, paddingTop: 24, paddingBottom: 28, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  profileAvatarRing: { borderWidth: 3, borderColor: theme.primaryLime + '60', borderRadius: 50, padding: 3 },
  companyName: { fontSize: 22, fontWeight: '700', color: '#FFFFFF', marginTop: 14 },
  companyType: { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  tierBadge: { flexDirection: 'row' as const, alignItems: 'center' as const, marginTop: 10, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1.5, gap: 6 },
  tierBadgeText: { fontSize: 13, fontWeight: '700' },
  editProfileButton: { marginTop: 12, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.4)', backgroundColor: 'rgba(255,255,255,0.1)' },
  editProfileText: { fontSize: 14, fontWeight: '600', color: '#FFFFFF' },
  pointsCard: { flexDirection: 'row' as const, alignItems: 'center' as const, backgroundColor: '#2A1B06', borderRadius: 16, padding: 16, marginTop: -14, marginBottom: 16, gap: 12, borderWidth: 1, borderColor: theme.gold + '25', ...theme.shadows.cardElevated },
  pointsIconBg: { width: 48, height: 48, borderRadius: 24, backgroundColor: theme.gold + '20', alignItems: 'center' as const, justifyContent: 'center' as const },
  pointsValue: { fontSize: 18, fontWeight: '700', color: theme.gold },
  pointsSubtext: { fontSize: 12, color: theme.textSecondary, marginTop: 2 },
  pointsDetailBtn: { backgroundColor: theme.gold, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  pointsDetailText: { fontSize: 13, fontWeight: '700', color: '#0D1B0F' },
  statsRow: { flexDirection: 'row' as const, gap: 10, marginBottom: 16 },
  statItem: { flex: 1, alignItems: 'center' as const, borderRadius: 16, paddingVertical: 16, gap: 4, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, ...theme.shadows.card },
  statValue: { fontSize: 24, fontWeight: '700' },
  statLabel: { fontSize: 12, fontWeight: '500', color: theme.textSecondary },
  menuSection: { backgroundColor: theme.surface, borderRadius: 16, overflow: 'hidden' as const, borderWidth: 1, borderColor: theme.border },
  menuItem: { flexDirection: 'row' as const, alignItems: 'center' as const, paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: theme.border },
  menuIconBg: { width: 40, height: 40, borderRadius: 12, backgroundColor: theme.backgroundTertiary, alignItems: 'center' as const, justifyContent: 'center' as const },
  menuTextContainer: { flex: 1, marginLeft: 12 },
  menuLabel: { fontSize: 15, fontWeight: '600', color: theme.textPrimary },
  menuSubtitle: { fontSize: 12, color: theme.textTertiary, marginTop: 1 },
  logoutButton: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, marginTop: 24, paddingVertical: 14, borderRadius: 14, backgroundColor: theme.error + '15', borderWidth: 1, borderColor: theme.error + '30', gap: 8 },
  logoutText: { fontSize: 15, fontWeight: '600', color: theme.error },
  versionText: { textAlign: 'center' as const, fontSize: 12, color: theme.textTertiary, marginTop: 20 },
});

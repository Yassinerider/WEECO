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

const TIER_CONFIG: Record<string, { label: string; color: string; bg: string; icon: string }> = {
  silver: { label: 'Silver', color: '#94A3B8', bg: '#F1F5F9', icon: 'shield-outline' },
  gold: { label: 'Gold', color: '#D97706', bg: '#FFFBEB', icon: 'star' },
  diamond: { label: 'Diamond', color: '#7C3AED', bg: '#F5F3FF', icon: 'diamond' },
};

const menuItems = [
  { icon: 'settings', label: 'Paramètres', subtitle: 'Compte, langue, thème' },
  { icon: 'notifications', label: 'Notifications', subtitle: 'Gérer les alertes' },
  { icon: 'shield', label: 'Confidentialité', subtitle: 'Données et sécurité' },
  { icon: 'help-outline', label: 'Aide & Support', subtitle: 'FAQ, contact' },
];

export default function ProfilScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { matches, subscriptionTier } = useApp();
  const { showAlert } = useAlert();
  const { logout, user } = useAuth();
  const { profile, profileLoading } = useUserProfile();
  const responsive = useResponsive();

  const tierInfo = TIER_CONFIG[subscriptionTier];

  const displayName = profile?.full_name || profile?.company_name || user?.email?.split('@')[0] || 'Utilisateur';
  const displayInitials = displayName.substring(0, 2).toUpperCase();
  const roleLabel = profile?.role === 'trainer' ? 'Formateur' : 'Entreprise';

  const handleLogout = () => {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    showAlert(
      'Se déconnecter',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Déconnexion',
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
          <View style={[styles.profileHeader, responsive.isDesktop && styles.profileHeaderDesktop]}>
            <View style={styles.avatarContainer}>
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>{displayInitials}</Text>
              </View>
              <Pressable style={styles.editAvatarButton}>
                <MaterialIcons name="edit" size={14} color="#FFFFFF" />
              </Pressable>
            </View>
            <Text style={[styles.companyName, { fontSize: responsive.fontSize(22, 24, 26) }]}>{displayName}</Text>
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

          {/* Content area */}
          <View style={responsive.isDesktop ? styles.desktopContent : undefined}>
            {/* Left column on desktop */}
            <View style={responsive.isDesktop ? styles.desktopLeftCol : undefined}>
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
                  <Text style={styles.statValue}>4.7</Text>
                  <Text style={styles.statLabel}>Note moy.</Text>
                </View>
              </View>

              {/* Subscription CTA */}
              <Pressable style={[styles.premiumCard, { backgroundColor: tierInfo.color, marginHorizontal: responsive.horizontalPadding }]} onPress={() => router.push('/subscription')}>
                <View style={styles.premiumContent}>
                  <View style={styles.premiumBadge}>
                    <Ionicons name={tierInfo.icon as any} size={18} color="#FFFFFF" />
                  </View>
                  <View style={styles.premiumInfo}>
                    <Text style={styles.premiumTitle}>WEECO {tierInfo.label}</Text>
                    <Text style={styles.premiumSubtitle}>
                      {subscriptionTier === 'diamond' ? 'Accès complet activé' : 'Passez au niveau supérieur'}
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
              </Pressable>
            </View>

            {/* Right column on desktop */}
            <View style={responsive.isDesktop ? styles.desktopRightCol : undefined}>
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
                <Text style={styles.logoutText}>Se déconnecter</Text>
              </Pressable>
            </View>
          </View>

          <Text style={styles.versionText}>WEECO v1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  desktopWrapper: {
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
  },
  profileHeader: {
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 20,
  },
  profileHeaderDesktop: {
    paddingTop: 32,
    paddingBottom: 28,
  },
  desktopContent: {
    flexDirection: 'row',
    gap: 20,
  },
  desktopLeftCol: {
    flex: 1,
  },
  desktopRightCol: {
    flex: 1,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 14,
  },
  avatarPlaceholder: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: theme.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  companyName: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.textPrimary,
  },
  companyType: {
    fontSize: 14,
    color: theme.textSecondary,
    marginTop: 2,
  },
  tierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    gap: 6,
  },
  tierBadgeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  editProfileButton: {
    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: theme.primary,
  },
  editProfileText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.primary,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginHorizontal: 20,
    backgroundColor: theme.backgroundSecondary,
    borderRadius: 16,
    paddingVertical: 18,
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.textPrimary,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: theme.border,
  },
  premiumCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    ...theme.shadows.cardElevated,
  },
  premiumContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  premiumBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  premiumInfo: {},
  premiumTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  premiumSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 1,
  },
  menuSection: {
    marginHorizontal: 20,
    backgroundColor: theme.surface,
    borderRadius: 16,
    overflow: 'hidden',
    ...theme.shadows.card,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.borderLight,
  },
  menuIconBg: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.textPrimary,
  },
  menuSubtitle: {
    fontSize: 12,
    color: theme.textTertiary,
    marginTop: 1,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 24,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: theme.error + '08',
    gap: 8,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.error,
  },
  versionText: {
    textAlign: 'center',
    fontSize: 12,
    color: theme.textTertiary,
    marginTop: 20,
  },
});

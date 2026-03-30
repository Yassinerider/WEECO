import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { theme } from '../../constants/theme';
import { config } from '../../constants/config';
import { dashboardStats, recentTrainings, categoryTrainerCount } from '../../services/mockData';
import { useApp } from '../../contexts/AppContext';
import { useResponsive } from '../../hooks/useResponsive';

const quickActions = [
  { icon: 'add-circle', label: 'Nouvelle\nformation', color: theme.primary },
  { icon: 'calendar-today', label: 'Planning', color: theme.accent },
  { icon: 'receipt-long', label: 'Factures', color: theme.warning },
  { icon: 'headset-mic', label: 'Support', color: '#8B5CF6' },
];

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { subscriptionTier } = useApp();
  const responsive = useResponsive();

  const TIER_LABEL: Record<string, { name: string; color: string; icon: string }> = {
    silver: { name: 'Silver', color: '#94A3B8', icon: 'shield-outline' },
    gold: { name: 'Gold', color: '#D97706', icon: 'star' },
    diamond: { name: 'Diamond', color: '#7C3AED', icon: 'diamond' },
  };

  const tier = TIER_LABEL[subscriptionTier];

  const maxWidth = responsive.value('100%' as any, '100%' as any, 960 as any);
  const hp = responsive.horizontalPadding;

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          { paddingBottom: insets.bottom + 16 },
          responsive.isDesktop && styles.desktopContainer,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={responsive.isDesktop ? { maxWidth: 960, width: '100%', alignSelf: 'center' } : undefined}>
          {/* Header */}
          <View style={[styles.header, { paddingHorizontal: hp }]}>
            <View style={{ flex: 1 }}>
              <View style={styles.greetingRow}>
                <Text style={[styles.greeting, { fontSize: responsive.fontSize(15, 16, 16) }]}>Bonjour</Text>
                <Pressable
                  style={[styles.tierChip, { backgroundColor: tier.color + '15', borderColor: tier.color }]}
                  onPress={() => router.push('/subscription')}
                >
                  <Ionicons name={tier.icon as any} size={12} color={tier.color} />
                  <Text style={[styles.tierChipText, { color: tier.color }]}>{tier.name}</Text>
                </Pressable>
              </View>
              <Text style={[styles.companyName, { fontSize: responsive.fontSize(24, 28, 30) }]}>Mon Entreprise</Text>
            </View>
            <Pressable style={styles.notifButton}>
              <Ionicons name="notifications-outline" size={24} color={theme.textPrimary} />
              <View style={styles.notifDot} />
            </Pressable>
          </View>

          {/* Stats Cards - responsive grid */}
          <View style={[
            styles.statsGrid,
            { paddingHorizontal: hp },
            responsive.isDesktop && styles.statsGridDesktop,
          ]}>
            <View style={[styles.statCard, { backgroundColor: '#EDFBF0' }, responsive.isDesktop && styles.statCardDesktop]}>
              <View style={[styles.statIconBg, { backgroundColor: theme.primary + '20' }]}>
                <MaterialIcons name="school" size={22} color={theme.primary} />
              </View>
              <Text style={[styles.statValue, { color: theme.primary }]}>{dashboardStats.formations}</Text>
              <Text style={styles.statLabel}>Formations</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: '#EFF6FF' }, responsive.isDesktop && styles.statCardDesktop]}>
              <View style={[styles.statIconBg, { backgroundColor: theme.accent + '20' }]}>
                <Ionicons name="heart" size={22} color={theme.accent} />
              </View>
              <Text style={[styles.statValue, { color: theme.accent }]}>{dashboardStats.matchesThisWeek}</Text>
              <Text style={styles.statLabel}>Matchs / sem.</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: '#FFFBEB' }, responsive.isDesktop && styles.statCardDesktop]}>
              <View style={[styles.statIconBg, { backgroundColor: theme.warning + '20' }]}>
                <FontAwesome5 name="money-bill-wave" size={18} color={theme.warning} />
              </View>
              <Text style={[styles.statValue, { color: theme.warning }]}>{(dashboardStats.budgetSpent / 1000).toFixed(0)}k</Text>
              <Text style={styles.statLabel}>Budget DH</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: '#FDF4FF' }, responsive.isDesktop && styles.statCardDesktop]}>
              <View style={[styles.statIconBg, { backgroundColor: '#8B5CF6' + '20' }]}>
                <FontAwesome5 name="star" size={18} color="#8B5CF6" />
              </View>
              <Text style={[styles.statValue, { color: '#8B5CF6' }]}>{dashboardStats.avgRating}</Text>
              <Text style={styles.statLabel}>Note moy.</Text>
            </View>
          </View>

          {/* Desktop: two-column layout for quick actions + categories */}
          <View style={responsive.isDesktop ? styles.twoColumnRow : undefined}>
            {/* Quick Actions */}
            <View style={[styles.section, { paddingHorizontal: hp }, responsive.isDesktop && { flex: 1 }]}>
              <Text style={styles.sectionTitle}>Actions rapides</Text>
              <View style={styles.quickActionsGrid}>
                {quickActions.map((action, i) => (
                  <Pressable key={i} style={[styles.quickActionItem, responsive.isDesktop && styles.quickActionItemDesktop]}>
                    <View style={[styles.quickActionIcon, { backgroundColor: action.color + '15' }]}>
                      <MaterialIcons name={action.icon as any} size={26} color={action.color} />
                    </View>
                    <Text style={styles.quickActionLabel}>{action.label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Categories */}
            <View style={[styles.section, { paddingHorizontal: hp }, responsive.isDesktop && { flex: 1 }]}>
              <Text style={styles.sectionTitle}>Catégories</Text>
              <View style={styles.categoriesWrap}>
                {Object.entries(categoryTrainerCount).slice(0, 8).map(([cat, count]) => (
                  <Pressable key={cat} style={styles.categoryChip}>
                    <Text style={styles.categoryChipText}>{cat}</Text>
                    <View style={styles.categoryCountBadge}>
                      <Text style={styles.categoryCountText}>{count}</Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>

          {/* Recent Trainings */}
          <View style={[styles.section, { paddingHorizontal: hp }]}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Formations récentes</Text>
              <Pressable>
                <Text style={styles.seeAllText}>Voir tout</Text>
              </Pressable>
            </View>
            <View style={responsive.isDesktop ? styles.trainingsGrid : undefined}>
              {recentTrainings.map((training) => {
                const statusConfig = config.trainingStatuses[training.status];
                return (
                  <Pressable
                    key={training.id}
                    style={[
                      styles.trainingCard,
                      responsive.isDesktop && styles.trainingCardDesktop,
                    ]}
                    onPress={() => router.push(`/trainer/${training.trainerPhoto.includes('photo-1560250097') ? '1' : '2'}`)}
                  >
                    <Image
                      source={{ uri: training.trainerPhoto }}
                      style={styles.trainingAvatar}
                      contentFit="cover"
                    />
                    <View style={styles.trainingInfo}>
                      <Text style={styles.trainingTitle} numberOfLines={1}>{training.title}</Text>
                      <Text style={styles.trainingTrainer}>{training.trainerName}</Text>
                      <Text style={styles.trainingDate}>{training.date}</Text>
                    </View>
                    <View style={styles.trainingRight}>
                      <View style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}>
                        <Text style={[styles.statusText, { color: statusConfig.color }]}>
                          {statusConfig.label}
                        </Text>
                      </View>
                      <Text style={styles.trainingPrice}>
                        {training.price.toLocaleString('fr-FR')} DH
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.backgroundSecondary,
  },
  desktopContainer: {
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  greeting: {
    fontSize: 15,
    color: theme.textSecondary,
    fontWeight: '500',
  },
  tierChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    gap: 4,
  },
  tierChipText: {
    fontSize: 10,
    fontWeight: '700',
  },
  companyName: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.textPrimary,
    marginTop: 2,
  },
  notifButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.card,
    position: 'relative',
  },
  notifDot: {
    position: 'absolute',
    top: 10,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.error,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 12,
  },
  statsGridDesktop: {
    flexWrap: 'nowrap',
  },
  statCard: {
    width: '47%',
    flexGrow: 1,
    borderRadius: 16,
    padding: 16,
    ...theme.shadows.card,
  },
  statCardDesktop: {
    width: 'auto',
    flex: 1,
  },
  statIconBg: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 13,
    color: theme.textSecondary,
    fontWeight: '500',
    marginTop: 2,
  },
  twoColumnRow: {
    flexDirection: 'row',
    gap: 16,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.textPrimary,
    marginBottom: 14,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.primary,
    marginBottom: 14,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickActionItem: {
    alignItems: 'center',
    width: '23%',
  },
  quickActionItemDesktop: {
    width: '23%',
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  quickActionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.textSecondary,
    textAlign: 'center',
    lineHeight: 16,
  },
  categoriesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
    ...theme.shadows.card,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.textPrimary,
  },
  categoryCountBadge: {
    backgroundColor: theme.primary + '15',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  categoryCountText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.primary,
  },
  trainingsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  trainingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    ...theme.shadows.card,
  },
  trainingCardDesktop: {
    width: '48.5%',
    marginBottom: 0,
  },
  trainingAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  trainingInfo: {
    flex: 1,
    marginLeft: 12,
  },
  trainingTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.textPrimary,
  },
  trainingTrainer: {
    fontSize: 13,
    color: theme.textSecondary,
    marginTop: 2,
  },
  trainingDate: {
    fontSize: 12,
    color: theme.textTertiary,
    marginTop: 2,
  },
  trainingRight: {
    alignItems: 'flex-end',
    marginLeft: 8,
  },
  statusBadge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  trainingPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.textPrimary,
    marginTop: 6,
  },
});

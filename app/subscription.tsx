import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { theme } from '../constants/theme';
import { config } from '../constants/config';
import { useApp } from '../contexts/AppContext';
import { useUserProfile } from '../hooks/useUserProfile';

type ViewMode = 'company' | 'trainer';

const TIER_ICONS: Record<string, string> = {
  'shield-outline': 'shield-outline',
  'star': 'star',
  'diamond': 'diamond',
};

export default function SubscriptionScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { subscriptionTier, setSubscriptionTier, points, usePoints } = useApp();
  const { profile } = useUserProfile();
  const [viewMode, setViewMode] = useState<ViewMode>(profile?.role === 'trainer' ? 'trainer' : 'company');
  const [selectedTier, setSelectedTier] = useState<string>(subscriptionTier);

  const tiers = viewMode === 'company' ? config.companyTiers : config.trainerTiers;

  const handleSelectTier = (tierKey: string) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    setSelectedTier(tierKey);
  };

  const handleSubscribe = () => {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSubscriptionTier(selectedTier as any);
    router.back();
  };

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={theme.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Abonnements</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroSection}>
          <Image source={require('../assets/images/weeco-logo.jpeg')} style={styles.logo} contentFit="contain" />
          <Text style={styles.heroTitle}>Choisissez votre plan</Text>
          <Text style={styles.heroSubtitle}>Debloquez tout le potentiel de WEECO LAB</Text>
        </View>

        {/* View Mode Toggle */}
        <View style={styles.modeToggle}>
          <Pressable
            style={[styles.modeTab, viewMode === 'company' && styles.modeTabActive]}
            onPress={() => { setViewMode('company'); setSelectedTier('essential'); }}
          >
            <Ionicons name="business" size={16} color={viewMode === 'company' ? '#FFFFFF' : theme.textSecondary} />
            <Text style={[styles.modeTabText, viewMode === 'company' && styles.modeTabTextActive]}>Entreprise</Text>
          </Pressable>
          <Pressable
            style={[styles.modeTab, viewMode === 'trainer' && styles.modeTabActive]}
            onPress={() => { setViewMode('trainer'); setSelectedTier('starter'); }}
          >
            <Ionicons name="school" size={16} color={viewMode === 'trainer' ? '#FFFFFF' : theme.textSecondary} />
            <Text style={[styles.modeTabText, viewMode === 'trainer' && styles.modeTabTextActive]}>Formateur</Text>
          </Pressable>
        </View>

        {/* Points banner */}
        <View style={styles.pointsBanner}>
          <View style={styles.pointsIconBg}>
            <Ionicons name="star" size={20} color={theme.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.pointsBannerTitle}>{points} points disponibles</Text>
            <Text style={styles.pointsBannerSub}>Utilisables pour votre abonnement (max 6 mois d\'accumulation)</Text>
          </View>
        </View>

        {/* Tier Cards */}
        {Object.entries(tiers).map(([key, tier]) => {
          const isSelected = selectedTier === key;
          const tierColor = tier.color;

          return (
            <Pressable
              key={key}
              style={[styles.tierCard, isSelected && { borderColor: tierColor, borderWidth: 2.5 }, !isSelected && { borderWidth: 1, borderColor: theme.border }]}
              onPress={() => handleSelectTier(key)}
            >
              {(tier as any).popular ? (
                <View style={[styles.popularBadge, { backgroundColor: tierColor }]}>
                  <Text style={styles.popularBadgeText}>POPULAIRE</Text>
                </View>
              ) : null}

              <View style={styles.tierHeader}>
                <View style={[styles.tierIconCircle, { backgroundColor: tier.bgColor }]}>
                  <Ionicons name={tier.icon as any} size={24} color={tierColor} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.tierName, { color: tierColor }]}>{tier.name}</Text>
                </View>
                <View style={styles.tierPriceBox}>
                  <Text style={[styles.tierPrice, { color: tierColor }]}>{tier.price.toLocaleString('fr-FR')}</Text>
                  <Text style={styles.tierPriceCurrency}>{tier.currency}/mois</Text>
                </View>
              </View>

              <View style={styles.featuresList}>
                {tier.features.map((feature, i) => (
                  <View key={i} style={styles.featureItem}>
                    <Ionicons name={feature.included ? 'checkmark-circle' : 'close-circle'} size={18} color={feature.included ? theme.primary : theme.textTertiary} />
                    <Text style={[styles.featureText, !feature.included && styles.featureTextDisabled]}>{feature.text}</Text>
                  </View>
                ))}
              </View>

              {isSelected ? (
                <View style={[styles.selectedIndicator, { backgroundColor: tierColor }]}>
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                </View>
              ) : null}
            </Pressable>
          );
        })}

        {/* How points work */}
        <View style={styles.pointsInfoCard}>
          <Text style={styles.pointsInfoTitle}>Systeme de Points</Text>

          <Text style={styles.pointsInfoSection}>Comment gagner :</Text>
          <View style={styles.pointsInfoItem}>
            <Ionicons name="create" size={16} color={theme.primary} />
            <Text style={styles.pointsInfoText}>Publier un post: +1 point</Text>
          </View>
          <View style={styles.pointsInfoItem}>
            <Ionicons name="heart" size={16} color={theme.heartRed} />
            <Text style={styles.pointsInfoText}>Recevoir un like: +5 points</Text>
          </View>
          <View style={styles.pointsInfoItem}>
            <Ionicons name="share-social" size={16} color={theme.accent} />
            <Text style={styles.pointsInfoText}>Partager a 5 contacts: +100 points</Text>
          </View>
          <View style={styles.pointsInfoItem}>
            <Ionicons name="trophy" size={16} color={theme.gold} />
            <Text style={styles.pointsInfoText}>Gagner un jeu: +1 point</Text>
          </View>

          <Text style={[styles.pointsInfoSection, { marginTop: 14 }]}>Comment utiliser :</Text>
          <View style={styles.pointsInfoItem}>
            <Ionicons name="card" size={16} color={theme.primary} />
            <Text style={styles.pointsInfoText}>Payer une partie de votre abonnement</Text>
          </View>
          <View style={styles.pointsInfoItem}>
            <Ionicons name="time" size={16} color={theme.gold} />
            <Text style={styles.pointsInfoText}>Accumulables jusqu\'a 6 mois</Text>
          </View>
          <View style={styles.pointsInfoItem}>
            <Ionicons name="speedometer" size={16} color={theme.accent} />
            <Text style={styles.pointsInfoText}>Limite mensuelle selon votre abonnement</Text>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom > 0 ? insets.bottom : 16 }]}>
        <Pressable
          style={[styles.subscribeButton, { backgroundColor: (tiers as any)[selectedTier]?.color || theme.primary }]}
          onPress={handleSubscribe}
        >
          <Text style={styles.subscribeButtonText}>
            Choisir {(tiers as any)[selectedTier]?.name} - {(tiers as any)[selectedTier]?.price} DH/mois
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.backgroundSecondary },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 8, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: theme.border },
  backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 17, fontWeight: '600', color: theme.textPrimary, textAlign: 'center' },
  heroSection: { alignItems: 'center', paddingTop: 24, paddingBottom: 8 },
  logo: { width: 72, height: 72, borderRadius: 16, marginBottom: 14 },
  heroTitle: { fontSize: 24, fontWeight: '800', color: theme.textPrimary, marginBottom: 6 },
  heroSubtitle: { fontSize: 14, color: theme.textSecondary, textAlign: 'center', paddingHorizontal: 40, lineHeight: 20 },
  modeToggle: { flexDirection: 'row', backgroundColor: '#FFFFFF', marginHorizontal: 20, marginTop: 20, marginBottom: 16, borderRadius: 14, padding: 4, ...theme.shadows.card },
  modeTab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 10, gap: 6 },
  modeTabActive: { backgroundColor: theme.primary },
  modeTabText: { fontSize: 14, fontWeight: '600', color: theme.textSecondary },
  modeTabTextActive: { color: '#FFFFFF' },
  pointsBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFBEB', marginHorizontal: 20, marginBottom: 16, borderRadius: 14, padding: 16, gap: 12 },
  pointsIconBg: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FEF3C7', alignItems: 'center', justifyContent: 'center' },
  pointsBannerTitle: { fontSize: 15, fontWeight: '700', color: theme.textPrimary },
  pointsBannerSub: { fontSize: 12, color: theme.textSecondary, marginTop: 2 },
  tierCard: { backgroundColor: '#FFFFFF', marginHorizontal: 20, marginBottom: 14, borderRadius: 18, padding: 20, position: 'relative', overflow: 'hidden', ...theme.shadows.card },
  popularBadge: { position: 'absolute', top: 0, right: 20, paddingHorizontal: 12, paddingVertical: 4, borderBottomLeftRadius: 8, borderBottomRightRadius: 8 },
  popularBadgeText: { fontSize: 10, fontWeight: '800', color: '#FFFFFF', letterSpacing: 1 },
  tierHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  tierIconCircle: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  tierName: { fontSize: 18, fontWeight: '800' },
  tierPriceBox: { alignItems: 'flex-end' },
  tierPrice: { fontSize: 26, fontWeight: '800' },
  tierPriceCurrency: { fontSize: 11, color: theme.textSecondary, fontWeight: '500' },
  featuresList: { marginTop: 14, gap: 8 },
  featureItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  featureText: { fontSize: 14, color: theme.textPrimary, fontWeight: '500', flex: 1 },
  featureTextDisabled: { color: theme.textTertiary, textDecorationLine: 'line-through' },
  selectedIndicator: { position: 'absolute', top: 16, left: 16, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  pointsInfoCard: { marginHorizontal: 20, marginTop: 8, backgroundColor: '#FFFFFF', borderRadius: 18, padding: 20, ...theme.shadows.card },
  pointsInfoTitle: { fontSize: 18, fontWeight: '700', color: theme.textPrimary, marginBottom: 14 },
  pointsInfoSection: { fontSize: 14, fontWeight: '600', color: theme.primary, marginBottom: 8 },
  pointsInfoItem: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  pointsInfoText: { fontSize: 14, color: theme.textSecondary, fontWeight: '500' },
  bottomBar: { backgroundColor: '#FFFFFF', paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: theme.border },
  subscribeButton: { alignItems: 'center', justifyContent: 'center', borderRadius: 14, paddingVertical: 16 },
  subscribeButtonText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});

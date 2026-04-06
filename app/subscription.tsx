import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { theme } from '../constants/theme';
import { useApp } from '../contexts/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { config } from '../constants/config';
import { useAuth } from '../template';
import { useUserProfile } from '../hooks/useUserProfile';
import { WeecoLabBanner } from '../components/ui/WeecoLabBanner';
import { GradientBackground } from '../components/layout/GradientBackground';

type TierKey = string;

export default function SubscriptionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { subscriptionTier, setSubscriptionTier, points } = useApp();
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const responsive = useResponsive();

  const isTrainer = profile?.role === 'trainer';
  const tiers = isTrainer ? config.trainerTiers : config.companyTiers;
  const tierKeys = Object.keys(tiers) as TierKey[];

  const [selectedTier, setSelectedTier] = useState<TierKey>(subscriptionTier);

  const handleSelectTier = useCallback((tierKey: TierKey) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    setSelectedTier(tierKey);
  }, []);

  const handleSubscribe = useCallback(() => {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSubscriptionTier(selectedTier as any);
    router.back();
  }, [selectedTier, setSubscriptionTier, router]);

  return (
    <GradientBackground>
    <SafeAreaView edges={['top']} style={styles.container}>
      <WeecoLabBanner />
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={theme.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Abonnement</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={responsive.isDesktop ? { maxWidth: 700, alignSelf: 'center', width: '100%' } : undefined}>
          {/* Gradient Banner */}
          <View style={styles.banner}>
            <Ionicons name="diamond" size={36} color={theme.primary} />
            <Text style={styles.bannerTitle}>WEECO LAB {isTrainer ? 'Formateur' : 'Entreprise'}</Text>
            <Text style={styles.bannerSubtitle}>Choisissez le plan adapte a vos besoins</Text>
          </View>

          {/* Points balance */}
          <View style={styles.pointsBalance}>
            <Ionicons name="star" size={20} color={theme.gold} />
            <Text style={styles.pointsBalanceText}>{points} points disponibles</Text>
            <Text style={styles.pointsBalanceHint}>Utilisables pour votre abonnement</Text>
          </View>

          {/* Tier Cards */}
          {tierKeys.map((key, index) => {
            const tier = (tiers as any)[key];
            const isSelected = selectedTier === key;
            const isPopular = tier.popular;

            return (
              <Animated.View key={key} entering={FadeInDown.delay(index * 100).duration(400)}>
                <Pressable
                  style={[styles.tierCard, isSelected && { borderColor: theme.primaryLime, borderWidth: 2 }]}
                  onPress={() => handleSelectTier(key)}
                >
                  {isPopular ? (
                    <LinearGradient
                      colors={[theme.primary, theme.primaryLime]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.popularBadge}
                    >
                      <Text style={styles.popularBadgeText}>POPULAIRE</Text>
                    </LinearGradient>
                  ) : null}

                  <View style={styles.tierHeader}>
                    <View style={[styles.tierIconBg, { backgroundColor: tier.color + '20' }]}>
                      <Ionicons name={tier.icon} size={24} color={tier.color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.tierName}>{tier.name}</Text>
                      <View style={styles.tierPriceRow}>
                        <Text style={[styles.tierPrice, { color: tier.color }]}>{tier.price.toLocaleString('fr-FR')}</Text>
                        <Text style={styles.tierCurrency}>{tier.currency}/mois</Text>
                      </View>
                    </View>
                    <View style={[styles.radioOuter, isSelected && { borderColor: theme.primaryLime }]}>
                      {isSelected ? <View style={styles.radioInner} /> : null}
                    </View>
                  </View>

                  <View style={styles.tierFeatures}>
                    {tier.features.map((feature: { text: string; included: boolean }, i: number) => (
                      <View key={i} style={styles.featureRow}>
                        <Ionicons
                          name={feature.included ? 'checkmark-circle' : 'close-circle'}
                          size={18}
                          color={feature.included ? theme.primaryLime : theme.textTertiary}
                        />
                        <Text style={[styles.featureText, !feature.included && styles.featureTextDisabled]}>
                          {feature.text}
                        </Text>
                      </View>
                    ))}
                  </View>
                </Pressable>
              </Animated.View>
            );
          })}

          {/* Points usage info */}
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>Comment utiliser vos points ?</Text>
            <Text style={styles.infoText}>
              Vous pouvez utiliser vos points pour payer une partie de votre abonnement mensuel.
              Les points sont accumulables jusqu'a 6 mois.
            </Text>
            <View style={styles.infoDivider} />
            <Text style={styles.infoTitle}>Comment gagner des points ?</Text>
            <View style={styles.infoItem}>
              <Ionicons name="create-outline" size={16} color={theme.primaryLime} />
              <Text style={styles.infoItemText}>Publier un post: +1 pt</Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="heart-outline" size={16} color={theme.heartRed} />
              <Text style={styles.infoItemText}>Recevoir un like: +5 pts</Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="share-social-outline" size={16} color={theme.secondary} />
              <Text style={styles.infoItemText}>Partager a 5 contacts: +100 pts</Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="trophy-outline" size={16} color={theme.gold} />
              <Text style={styles.infoItemText}>Gagner un jeu: +1 pt</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* CTA */}
      <View style={[styles.ctaContainer, { paddingBottom: insets.bottom > 0 ? insets.bottom : 16 }]}>
        <Pressable style={styles.ctaButton} onPress={handleSubscribe}>
          <LinearGradient
            colors={[theme.primary, theme.primaryLime]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaGradient}
          >
            <Text style={styles.ctaText}>Souscrire maintenant</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8, paddingVertical: 8, backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border },
  backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: theme.textPrimary },
  banner: { marginHorizontal: 16, marginTop: 16, borderRadius: 20, padding: 24, alignItems: 'center', gap: 8, backgroundColor: theme.surfaceTinted, borderWidth: 1, borderColor: theme.border },
  bannerTitle: { fontSize: 24, fontWeight: '800', color: theme.textPrimary },
  bannerSubtitle: { fontSize: 14, color: theme.textSecondary },
  pointsBalance: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.gold + '10', marginHorizontal: 16, marginTop: 16, borderRadius: 14, padding: 14, gap: 8, flexWrap: 'wrap', borderWidth: 1, borderColor: theme.gold + '20' },
  pointsBalanceText: { fontSize: 15, fontWeight: '700', color: theme.gold },
  pointsBalanceHint: { fontSize: 12, color: theme.textSecondary },
  tierCard: { backgroundColor: theme.surface, marginHorizontal: 16, marginTop: 16, borderRadius: 18, padding: 20, borderWidth: 1, borderColor: theme.border, ...theme.shadows.card },
  popularBadge: { position: 'absolute', top: -1, right: 16, paddingHorizontal: 12, paddingVertical: 4, borderBottomLeftRadius: 8, borderBottomRightRadius: 8 },
  popularBadgeText: { fontSize: 10, fontWeight: '800', color: '#0D1B0F', letterSpacing: 1 },
  tierHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  tierIconBg: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  tierName: { fontSize: 18, fontWeight: '700', color: theme.textPrimary },
  tierPriceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginTop: 2 },
  tierPrice: { fontSize: 22, fontWeight: '800' },
  tierCurrency: { fontSize: 13, color: theme.textSecondary, fontWeight: '500' },
  radioOuter: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: theme.border, alignItems: 'center', justifyContent: 'center' },
  radioInner: { width: 14, height: 14, borderRadius: 7, backgroundColor: theme.primaryLime },
  tierFeatures: { gap: 8 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  featureText: { fontSize: 14, color: theme.textPrimary, fontWeight: '500' },
  featureTextDisabled: { color: theme.textTertiary },
  infoCard: { backgroundColor: theme.surface, marginHorizontal: 16, marginTop: 20, borderRadius: 18, padding: 20, borderWidth: 1, borderColor: theme.border },
  infoTitle: { fontSize: 15, fontWeight: '700', color: theme.textPrimary, marginBottom: 8 },
  infoText: { fontSize: 14, color: theme.textSecondary, lineHeight: 21, marginBottom: 4 },
  infoDivider: { height: 1, backgroundColor: theme.border, marginVertical: 14 },
  infoItem: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  infoItemText: { fontSize: 13, color: theme.textSecondary, fontWeight: '500' },
  ctaContainer: { paddingHorizontal: 16, paddingTop: 12, backgroundColor: theme.surface, borderTopWidth: 1, borderTopColor: theme.border },
  ctaButton: { borderRadius: 14, overflow: 'hidden' },
  ctaGradient: { paddingVertical: 16, alignItems: 'center' },
  ctaText: { fontSize: 17, fontWeight: '700', color: '#0D1B0F' },
});

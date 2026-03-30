import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Dimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { theme } from '../constants/theme';
import { config } from '../constants/config';
import { useApp } from '../contexts/AppContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type BillingPeriod = 'monthly' | 'yearly';

const TIER_ICONS: Record<string, string> = {
  silver: 'shield-outline',
  gold: 'star',
  diamond: 'diamond',
};

export default function SubscriptionScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { subscriptionTier, setSubscriptionTier } = useApp();
  const [billing, setBilling] = useState<BillingPeriod>('monthly');
  const [selectedTier, setSelectedTier] = useState<string>(subscriptionTier);

  const tiers = config.subscriptionTiers;

  const handleSelectTier = (tierKey: string) => {
    Haptics.selectionAsync();
    setSelectedTier(tierKey);
  };

  const handleSubscribe = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSubscriptionTier(selectedTier as any);
    router.back();
  };

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      {/* Header */}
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
        {/* Logo & Title */}
        <View style={styles.heroSection}>
          <Image source={require('../assets/images/weeco-logo.jpeg')} style={styles.logo} contentFit="contain" />
          <Text style={styles.heroTitle}>Choisissez votre plan</Text>
          <Text style={styles.heroSubtitle}>
            Débloquez tout le potentiel de WEECO pour votre entreprise
          </Text>
        </View>

        {/* Billing Toggle */}
        <View style={styles.billingToggle}>
          <Pressable
            style={[styles.billingOption, billing === 'monthly' && styles.billingOptionActive]}
            onPress={() => setBilling('monthly')}
          >
            <Text style={[styles.billingText, billing === 'monthly' && styles.billingTextActive]}>Mensuel</Text>
          </Pressable>
          <Pressable
            style={[styles.billingOption, billing === 'yearly' && styles.billingOptionActive]}
            onPress={() => setBilling('yearly')}
          >
            <Text style={[styles.billingText, billing === 'yearly' && styles.billingTextActive]}>Annuel</Text>
            <View style={styles.saveBadge}>
              <Text style={styles.saveBadgeText}>-17%</Text>
            </View>
          </Pressable>
        </View>

        {/* Tier Cards */}
        {Object.entries(tiers).map(([key, tier]) => {
          const isSelected = selectedTier === key;
          const isCurrent = subscriptionTier === key;
          const price = billing === 'monthly' ? tier.monthlyPrice : Math.round(tier.yearlyPrice / 12);
          const totalPrice = billing === 'yearly' ? tier.yearlyPrice : tier.monthlyPrice;
          const tierColor = tier.color;

          return (
            <Pressable
              key={key}
              style={[
                styles.tierCard,
                isSelected && { borderColor: tierColor, borderWidth: 2.5 },
                !isSelected && { borderWidth: 1, borderColor: theme.border },
              ]}
              onPress={() => handleSelectTier(key)}
            >
              {(tier as any).popular && (
                <View style={[styles.popularBadge, { backgroundColor: tierColor }]}>
                  <Text style={styles.popularBadgeText}>POPULAIRE</Text>
                </View>
              )}

              <View style={styles.tierHeader}>
                <View style={[styles.tierIconCircle, { backgroundColor: tier.bgColor }]}>
                  <Ionicons name={TIER_ICONS[key] as any} size={24} color={tierColor} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.tierName, { color: tierColor }]}>{tier.name}</Text>
                  {isCurrent && (
                    <View style={[styles.currentBadge, { backgroundColor: tierColor + '15' }]}>
                      <Text style={[styles.currentBadgeText, { color: tierColor }]}>Actuel</Text>
                    </View>
                  )}
                </View>
                <View style={styles.tierPriceBox}>
                  <Text style={[styles.tierPrice, { color: tierColor }]}>{price.toLocaleString('fr-FR')}</Text>
                  <Text style={styles.tierPriceCurrency}>{tier.currency}/mois</Text>
                </View>
              </View>

              {billing === 'yearly' && (
                <Text style={styles.yearlyTotal}>
                  Facturé {totalPrice.toLocaleString('fr-FR')} {tier.currency}/an
                </Text>
              )}

              {/* Features */}
              <View style={styles.featuresList}>
                {tier.features.map((feature, i) => (
                  <View key={i} style={styles.featureItem}>
                    <Ionicons
                      name={feature.included ? 'checkmark-circle' : 'close-circle'}
                      size={18}
                      color={feature.included ? theme.primary : theme.textTertiary}
                    />
                    <Text style={[
                      styles.featureText,
                      !feature.included && styles.featureTextDisabled,
                    ]}>
                      {feature.text}
                    </Text>
                  </View>
                ))}
              </View>

              {isSelected && (
                <View style={[styles.selectedIndicator, { backgroundColor: tierColor }]}>
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Bottom CTA */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom > 0 ? insets.bottom : 16 }]}>
        <Pressable
          style={[
            styles.subscribeButton,
            { backgroundColor: tiers[selectedTier as keyof typeof tiers]?.color || theme.primary },
          ]}
          onPress={handleSubscribe}
        >
          <Text style={styles.subscribeButtonText}>
            {subscriptionTier === selectedTier ? 'Plan actuel' : `Passer au plan ${tiers[selectedTier as keyof typeof tiers]?.name}`}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.backgroundSecondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '600',
    color: theme.textPrimary,
    textAlign: 'center',
  },
  heroSection: {
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 8,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 16,
    marginBottom: 14,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.textPrimary,
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 14,
    color: theme.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 20,
  },
  billingToggle: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 16,
    borderRadius: 14,
    padding: 4,
    ...theme.shadows.card,
  },
  billingOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  billingOptionActive: {
    backgroundColor: theme.primary,
  },
  billingText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.textSecondary,
  },
  billingTextActive: {
    color: '#FFFFFF',
  },
  saveBadge: {
    backgroundColor: theme.primaryLime + '30',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  saveBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: theme.primaryDark,
  },
  tierCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 14,
    borderRadius: 18,
    padding: 20,
    position: 'relative',
    overflow: 'hidden',
    ...theme.shadows.card,
  },
  popularBadge: {
    position: 'absolute',
    top: 0,
    right: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  popularBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  tierHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
  },
  tierIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tierName: {
    fontSize: 18,
    fontWeight: '800',
  },
  currentBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 2,
  },
  currentBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  tierPriceBox: {
    alignItems: 'flex-end',
  },
  tierPrice: {
    fontSize: 26,
    fontWeight: '800',
  },
  tierPriceCurrency: {
    fontSize: 11,
    color: theme.textSecondary,
    fontWeight: '500',
  },
  yearlyTotal: {
    fontSize: 12,
    color: theme.textTertiary,
    textAlign: 'right',
    marginBottom: 8,
  },
  featuresList: {
    marginTop: 14,
    gap: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  featureText: {
    fontSize: 14,
    color: theme.textPrimary,
    fontWeight: '500',
    flex: 1,
  },
  featureTextDisabled: {
    color: theme.textTertiary,
    textDecorationLine: 'line-through',
  },
  selectedIndicator: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBar: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  subscribeButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingVertical: 16,
  },
  subscribeButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

import React, { useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons, FontAwesome } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolation,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { theme } from '../../constants/theme';
import { config } from '../../constants/config';
import { useApp } from '../../contexts/AppContext';
import { Trainer, TIER_CONFIG } from '../../services/mockData';
import { useResponsive } from '../../hooks/useResponsive';
import MatchPopup from '../../components/feature/MatchPopup';
import { WeecoLabBanner } from '../../components/ui/WeecoLabBanner';
import { GradientBackground } from '../../components/layout/GradientBackground';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

const SWIPE_THRESHOLD = 120;

function SwipeCard({
  trainer, isTop, index, onSwipeLeft, onSwipeRight, onSuperLike, onTap, cardWidth, cardHeight, screenWidth, t, isGlass,
}: {
  trainer: Trainer; isTop: boolean; index: number; onSwipeLeft: () => void; onSwipeRight: () => void; onSuperLike: () => void; onTap: () => void; cardWidth: number; cardHeight: number; screenWidth: number; t: (key: string) => string; isGlass: boolean;
}) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const cardScale = useSharedValue(isTop ? 1 : 0.95 - index * 0.03);
  const cardTranslateY = useSharedValue(isTop ? 0 : index * 8);

  useEffect(() => {
    if (isTop) {
      cardScale.value = withSpring(1, { damping: 20 });
      cardTranslateY.value = withSpring(0, { damping: 20 });
    }
  }, [isTop]);

  const handleSwipeComplete = useCallback((direction: 'left' | 'right') => {
    if (direction === 'right') {
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSwipeRight();
    } else {
      if (Platform.OS !== 'web') Haptics.selectionAsync();
      onSwipeLeft();
    }
  }, [onSwipeLeft, onSwipeRight]);

  const tapGesture = Gesture.Tap().enabled(isTop).onEnd(() => { runOnJS(onTap)(); });

  const panGesture = Gesture.Pan().enabled(isTop)
    .onUpdate((event) => { translateX.value = event.translationX; translateY.value = event.translationY * 0.5; })
    .onEnd((event) => {
      if (event.translationX > SWIPE_THRESHOLD) {
        translateX.value = withTiming(screenWidth * 1.5, { duration: 300 }, () => { runOnJS(handleSwipeComplete)('right'); });
      } else if (event.translationX < -SWIPE_THRESHOLD) {
        translateX.value = withTiming(-screenWidth * 1.5, { duration: 300 }, () => { runOnJS(handleSwipeComplete)('left'); });
      } else {
        translateX.value = withSpring(0, { damping: 15, stiffness: 150 });
        translateY.value = withSpring(0, { damping: 15, stiffness: 150 });
      }
    });

  const composed = Gesture.Race(panGesture, tapGesture);

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: isTop ? translateY.value : cardTranslateY.value },
      { rotate: `${interpolate(translateX.value, [-screenWidth, 0, screenWidth], [-18, 0, 18], Extrapolation.CLAMP)}deg` },
      { scale: cardScale.value },
    ],
  }));

  const likeOverlayStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, SWIPE_THRESHOLD], [0, 1], Extrapolation.CLAMP),
  }));

  const passOverlayStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-SWIPE_THRESHOLD, 0], [1, 0], Extrapolation.CLAMP),
  }));

  const availabilityKey = `availability.${trainer.availability}`;
  const availabilityLabel = t(availabilityKey);
  const availabilityConfig = config.availabilityStatuses[trainer.availability];

  const avatarSource = trainer.localAvatar
    ? trainer.localAvatar
    : trainer.photoUrl
      ? { uri: trainer.photoUrl }
      : null;

  const swipeCardR = isGlass ? 30 : 24;

  return (
    <GestureDetector gesture={composed}>
      <Animated.View style={[cardStyles.card, animatedCardStyle, { zIndex: 100 - index, width: cardWidth, height: cardHeight, borderRadius: swipeCardR }]}>
        {avatarSource ? (
          <Image source={avatarSource} style={cardStyles.cardFullImage} contentFit="cover" transition={200} />
        ) : (
          <View style={[cardStyles.cardFullImage, { backgroundColor: trainer.avatarColor + '30' }]}>
            <Text style={{ fontSize: 80, fontWeight: '800', color: trainer.avatarColor }}>{trainer.avatarInitial}</Text>
          </View>
        )}

        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.02)', 'rgba(0,0,0,0.25)', 'rgba(0,0,0,0.7)', 'rgba(0,0,0,0.92)']}
          locations={[0, 0.3, 0.5, 0.7, 1]}
          style={cardStyles.cardGradientOverlay}
        />

        <Animated.View style={[cardStyles.swipeOverlay, cardStyles.likeOverlay, likeOverlayStyle]}>
          <View style={cardStyles.likeStamp}><Text style={cardStyles.likeStampText}>{t('discover.like')}</Text></View>
        </Animated.View>
        <Animated.View style={[cardStyles.swipeOverlay, cardStyles.passOverlay, passOverlayStyle]}>
          <View style={cardStyles.passStamp}><Text style={cardStyles.passStampText}>{t('discover.pass')}</Text></View>
        </Animated.View>

        <View style={cardStyles.cardTopTags}>
          <View style={[cardStyles.tierBadge, { backgroundColor: TIER_CONFIG[trainer.subscriptionTier].color + '35' }]}>
            <Ionicons name={TIER_CONFIG[trainer.subscriptionTier].icon as any} size={12} color={TIER_CONFIG[trainer.subscriptionTier].color === '#FFD700' ? '#FFD700' : TIER_CONFIG[trainer.subscriptionTier].color === '#E5E4E2' ? '#CCC' : '#7DD3FC'} />
            <Text style={[cardStyles.tierBadgeText, { color: TIER_CONFIG[trainer.subscriptionTier].color === '#FFD700' ? '#FFD700' : TIER_CONFIG[trainer.subscriptionTier].color === '#E5E4E2' ? '#CCC' : '#7DD3FC' }]}>{TIER_CONFIG[trainer.subscriptionTier].label}</Text>
          </View>
          {trainer.categories.slice(0, 2).map((cat, i) => (
            <View key={i} style={cardStyles.categoryTag}><Text style={cardStyles.categoryTagText}>{cat}</Text></View>
          ))}
        </View>

        <View style={cardStyles.tapHint}>
          <Ionicons name="expand-outline" size={14} color="#FFFFFF" />
          <Text style={cardStyles.tapHintText}>{t('discover.viewProfile')}</Text>
        </View>

        <View style={[cardStyles.cardInfoContainer, { borderBottomLeftRadius: swipeCardR - 2, borderBottomRightRadius: swipeCardR - 2 }]}>
          {Platform.OS === 'ios' ? (
            <BlurView intensity={40} tint="dark" style={cardStyles.cardInfoBlur}>
              <CardInfoContent trainer={trainer} availabilityLabel={availabilityLabel} availabilityConfig={availabilityConfig} t={t} />
            </BlurView>
          ) : (
            <View style={cardStyles.cardInfoFallback}>
              <CardInfoContent trainer={trainer} availabilityLabel={availabilityLabel} availabilityConfig={availabilityConfig} t={t} />
            </View>
          )}
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

function CardInfoContent({ trainer, availabilityLabel, availabilityConfig, t }: { trainer: Trainer; availabilityLabel: string; availabilityConfig: { label: string; color: string }; t: (key: string) => string }) {
  return (
    <View style={cardStyles.cardInfo}>
      <View style={cardStyles.cardInfoHeader}>
        <Text style={cardStyles.trainerName} numberOfLines={1}>{trainer.name}</Text>
        <View style={cardStyles.ratingBadge}>
          <FontAwesome name="star" size={13} color={theme.gold} />
          <Text style={cardStyles.ratingText}>{trainer.rating}</Text>
        </View>
      </View>
      <View style={cardStyles.cardDetails}>
        <View style={cardStyles.detailItem}>
          <Ionicons name="location-outline" size={13} color="rgba(255,255,255,0.7)" />
          <Text style={cardStyles.detailText}>{trainer.location}</Text>
        </View>
        <View style={cardStyles.detailItem}>
          <Ionicons name="briefcase-outline" size={13} color="rgba(255,255,255,0.7)" />
          <Text style={cardStyles.detailText}>{trainer.experience} {t('discover.yearsExp')}</Text>
        </View>
        <View style={cardStyles.detailItem}>
          <Ionicons name="language-outline" size={13} color="rgba(255,255,255,0.7)" />
          <Text style={cardStyles.detailText}>{trainer.languages.slice(0, 3).join(', ')}</Text>
        </View>
      </View>
      <Text style={cardStyles.trainerBio} numberOfLines={2}>{trainer.bio}</Text>
      <View style={cardStyles.cardFooter}>
        <View style={cardStyles.priceContainer}>
          <Text style={cardStyles.priceValue}>{trainer.dailyRate.toLocaleString('fr-FR')} DH</Text>
          <Text style={cardStyles.priceUnit}> {t('discover.perDay')}</Text>
        </View>
        <View style={[cardStyles.availabilityBadge, { backgroundColor: availabilityConfig.color + '25' }]}>
          <View style={[cardStyles.availabilityDot, { backgroundColor: availabilityConfig.color }]} />
          <Text style={[cardStyles.availabilityText, { color: availabilityConfig.color }]}>{availabilityLabel}</Text>
        </View>
      </View>
    </View>
  );
}

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const responsive = useResponsive();
  const { colors, isDark, isGlass, isDarkGlass } = useTheme();
  const { t } = useLanguage();
  const { filteredTrainers, selectedCategory, setSelectedCategory, swipeRight, swipeLeft, superLike, showMatch, lastMatchedTrainer, dismissMatch } = useApp();

  const visibleTrainers = useMemo(() => filteredTrainers.slice(0, config.maxVisibleCards), [filteredTrainers]);

  const cardWidth = responsive.value(responsive.width - 32, Math.min(400, responsive.width - 48), Math.min(420, responsive.width * 0.35));
  const cardHeight = responsive.value(responsive.height * 0.6, responsive.height * 0.62, responsive.height * 0.68);

  const handleTapCard = useCallback((trainerId: string) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    router.push(`/trainer/${trainerId}`);
  }, [router]);

  const chipR = isGlass ? 24 : 22;
  // Bottom spacing for floating tab bar
  const actionsPaddingBottom = isGlass ? insets.bottom + 80 : (insets.bottom > 0 ? 4 : 12);

  return (
    <GradientBackground>
      <SafeAreaView edges={['top']} style={styles.container}>
        <WeecoLabBanner />

        <View style={styles.filterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.filterScroll, { paddingHorizontal: responsive.horizontalPadding }]}>
            {config.categories.map((cat) => (
              <Pressable
                key={cat}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: isDarkGlass ? 'rgba(255,255,255,0.06)' : isDark ? colors.surface : isGlass ? 'rgba(255,255,255,0.45)' : colors.surface,
                    borderColor: isDarkGlass ? 'rgba(255,255,255,0.08)' : isDark ? colors.border : isGlass ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.5)',
                    borderWidth: 1.5,
                    borderTopColor: isDarkGlass ? 'rgba(255,255,255,0.10)' : isDark ? colors.border : isGlass ? 'rgba(255,255,255,0.60)' : 'rgba(255,255,255,0.6)',
                    borderLeftColor: isDarkGlass ? 'rgba(255,255,255,0.08)' : isDark ? colors.border : isGlass ? 'rgba(255,255,255,0.50)' : 'rgba(255,255,255,0.5)',
                    borderRadius: chipR,
                  },
                  selectedCategory === cat && { backgroundColor: '#4CAF50', borderColor: '#4CAF50', borderTopColor: '#4CAF50', borderLeftColor: '#4CAF50' },
                ]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={[styles.filterChipText, { color: colors.textSecondary }, selectedCategory === cat && styles.filterChipTextActive]}>{cat}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View style={styles.mainContent}>
          <View style={styles.cardStack}>
            {visibleTrainers.length > 0 ? (
              visibleTrainers.map((trainer, index) => (
                <SwipeCard
                  key={trainer.id} trainer={trainer} isTop={index === 0} index={index}
                  onSwipeLeft={() => swipeLeft(trainer.id)} onSwipeRight={() => swipeRight(trainer)} onSuperLike={() => superLike(trainer)}
                  onTap={() => handleTapCard(trainer.id)} cardWidth={cardWidth} cardHeight={cardHeight} screenWidth={responsive.width} t={t} isGlass={isGlass}
                />
              )).reverse()
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="search" size={56} color={colors.textTertiary} />
                <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>{t('discover.noMoreProfiles')}</Text>
                <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>{t('discover.changeFilters')}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Glossy action buttons */}
        {visibleTrainers.length > 0 ? (
          <View style={[styles.actions, { paddingBottom: actionsPaddingBottom }]}>
            <Pressable
              style={({ pressed }) => [styles.actionButton, pressed && { opacity: 0.8, transform: [{ scale: 0.95 }] }]}
              onPress={() => { if (visibleTrainers.length > 0) swipeLeft(visibleTrainers[0].id); }}
            >
              <LinearGradient colors={isDarkGlass ? ['#252525', '#1e1e1e', '#1a1a1a'] : isDark ? ['#3A3D3B', '#2A2D2B', '#222524'] : isGlass ? ['#F0F4F8', '#E0E6EE', '#D2DAEA'] : ['#EEF1F5', '#DDE3EB', '#CCD4DE']} style={styles.actionGradient}>
                <Ionicons name="close" size={28} color={isDark ? '#888' : '#777'} />
              </LinearGradient>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.actionButton, styles.likeButton, pressed && { opacity: 0.85, transform: [{ scale: 0.95 }] }]}
              onPress={() => { if (visibleTrainers.length > 0) swipeRight(visibleTrainers[0]); }}
            >
              <LinearGradient colors={['#66D16A', '#4CAF50', '#2E9D3E']} style={styles.actionGradient}>
                <Ionicons name="heart" size={26} color="#FFFFFF" />
              </LinearGradient>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.actionButton, pressed && { opacity: 0.8, transform: [{ scale: 0.95 }] }]}
              onPress={() => { if (visibleTrainers.length > 0) superLike(visibleTrainers[0]); }}
            >
              <LinearGradient colors={isDarkGlass ? ['#252525', '#1e1e1e', '#1a1a1a'] : isDark ? ['#3A3D3B', '#2A2D2B', '#222524'] : isGlass ? ['#F0F4F8', '#E0E6EE', '#D2DAEA'] : ['#EEF1F5', '#DDE3EB', '#CCD4DE']} style={styles.actionGradient}>
                <FontAwesome name="star" size={22} color={theme.primary} />
              </LinearGradient>
            </Pressable>
          </View>
        ) : null}

        {showMatch && lastMatchedTrainer ? <MatchPopup trainer={lastMatchedTrainer} onDismiss={dismissMatch} /> : null}
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  filterContainer: { height: 44 },
  filterScroll: { paddingHorizontal: 16, gap: 8, alignItems: 'center' },
  filterChip: { paddingHorizontal: 18, paddingVertical: 10 },
  filterChipText: { fontSize: 13, fontWeight: '600' },
  filterChipTextActive: { color: '#FFFFFF' },
  mainContent: { flex: 1 },
  cardStack: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  emptyState: { alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyTitle: { fontSize: 20, fontWeight: '700' },
  emptySubtitle: { fontSize: 15, textAlign: 'center' },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20, paddingTop: 10 },
  actionButton: {
    width: 66, height: 66, borderRadius: 33, overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.18, shadowRadius: 12 },
      android: { elevation: 8 },
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.18, shadowRadius: 12 },
    }),
  },
  actionGradient: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', borderRadius: 33 },
  likeButton: {},
});

const cardStyles = StyleSheet.create({
  card: {
    position: 'absolute', overflow: 'hidden', backgroundColor: '#1A1D1B',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 20 },
      android: { elevation: 10 },
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 20 },
    }),
  },
  cardFullImage: {
    ...StyleSheet.absoluteFillObject, width: '100%', height: '100%',
    alignItems: 'center', justifyContent: 'center', backgroundColor: '#E5E7EB',
  },
  cardGradientOverlay: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '65%' },
  swipeOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  likeOverlay: { backgroundColor: 'rgba(46, 157, 62, 0.15)' },
  passOverlay: { backgroundColor: 'rgba(239, 68, 68, 0.15)' },
  likeStamp: { borderWidth: 4, borderColor: '#4CB050', borderRadius: 12, paddingHorizontal: 24, paddingVertical: 10, transform: [{ rotate: '-20deg' }] },
  likeStampText: { fontSize: 36, fontWeight: '800', color: '#4CB050', letterSpacing: 3 },
  passStamp: { borderWidth: 4, borderColor: theme.error, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 10, transform: [{ rotate: '20deg' }] },
  passStampText: { fontSize: 36, fontWeight: '800', color: theme.error, letterSpacing: 3 },
  cardTopTags: { position: 'absolute', top: 14, left: 14, right: 14, flexDirection: 'row', flexWrap: 'wrap', gap: 6, zIndex: 5 },
  categoryTag: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  categoryTagText: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  tierBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, gap: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  tierBadgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  tapHint: { position: 'absolute', top: 14, right: 14, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, gap: 4, zIndex: 5 },
  tapHintText: { fontSize: 11, fontWeight: '600', color: '#FFFFFF' },
  cardInfoContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, overflow: 'hidden' },
  cardInfoBlur: { padding: 18, paddingBottom: 16, overflow: 'hidden' },
  cardInfoFallback: { padding: 18, paddingBottom: 16, backgroundColor: 'rgba(0,0,0,0.65)' },
  cardInfo: {},
  cardInfoHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  trainerName: { fontSize: 24, fontWeight: '800', color: '#FFFFFF', flex: 1, textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  ratingBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(245, 158, 11, 0.25)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, gap: 4, marginLeft: 8 },
  ratingText: { fontSize: 14, fontWeight: '700', color: theme.gold },
  cardDetails: { gap: 3, marginBottom: 6 },
  detailItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  detailText: { fontSize: 13, color: 'rgba(255,255,255,0.85)', fontWeight: '500' },
  trainerBio: { fontSize: 13, lineHeight: 18, color: 'rgba(255,255,255,0.7)', marginBottom: 10 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  priceContainer: { flexDirection: 'row', alignItems: 'baseline' },
  priceValue: { fontSize: 20, fontWeight: '800', color: '#4CB050', textShadowColor: 'rgba(0,0,0,0.4)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 },
  priceUnit: { fontSize: 13, fontWeight: '500', color: 'rgba(255,255,255,0.7)' },
  availabilityBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, gap: 5 },
  availabilityDot: { width: 7, height: 7, borderRadius: 3.5 },
  availabilityText: { fontSize: 12, fontWeight: '600' },
});

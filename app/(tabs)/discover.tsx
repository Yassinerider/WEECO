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
import { theme } from '../../constants/theme';
import { config } from '../../constants/config';
import { useApp } from '../../contexts/AppContext';
import { Trainer, TIER_CONFIG } from '../../services/mockData';
import { useResponsive } from '../../hooks/useResponsive';
import MatchPopup from '../../components/feature/MatchPopup';
import { WeecoLabBanner } from '../../components/ui/WeecoLabBanner';

const SWIPE_THRESHOLD = 120;

function SwipeCard({
  trainer, isTop, index, onSwipeLeft, onSwipeRight, onSuperLike, onTap, cardWidth, cardHeight, screenWidth,
}: {
  trainer: Trainer; isTop: boolean; index: number; onSwipeLeft: () => void; onSwipeRight: () => void; onSuperLike: () => void; onTap: () => void; cardWidth: number; cardHeight: number; screenWidth: number;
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

  const availabilityConfig = config.availabilityStatuses[trainer.availability];

  // Determine avatar source
  const avatarSource = trainer.localAvatar
    ? trainer.localAvatar
    : trainer.photoUrl
      ? { uri: trainer.photoUrl }
      : null;

  return (
    <GestureDetector gesture={composed}>
      <Animated.View style={[styles.card, animatedCardStyle, { zIndex: 100 - index, width: cardWidth, height: cardHeight }]}>
        {/* Full-bleed avatar image */}
        {avatarSource ? (
          <Image
            source={avatarSource}
            style={styles.cardFullImage}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <View style={[styles.cardFullImage, { backgroundColor: trainer.avatarColor + '30' }]}>
            <Text style={{ fontSize: 80, fontWeight: '800', color: trainer.avatarColor }}>{trainer.avatarInitial}</Text>
          </View>
        )}

        {/* Dark gradient overlay on bottom half */}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.02)', 'rgba(0,0,0,0.25)', 'rgba(0,0,0,0.7)', 'rgba(0,0,0,0.92)']}
          locations={[0, 0.3, 0.5, 0.7, 1]}
          style={styles.cardGradientOverlay}
        />

        {/* Swipe overlays */}
        <Animated.View style={[styles.swipeOverlay, styles.likeOverlay, likeOverlayStyle]}>
          <View style={styles.likeStamp}><Text style={styles.likeStampText}>LIKE</Text></View>
        </Animated.View>
        <Animated.View style={[styles.swipeOverlay, styles.passOverlay, passOverlayStyle]}>
          <View style={styles.passStamp}><Text style={styles.passStampText}>PASSER</Text></View>
        </Animated.View>

        {/* Top tags - tier + categories */}
        <View style={styles.cardTopTags}>
          <View style={[styles.tierBadge, { backgroundColor: TIER_CONFIG[trainer.subscriptionTier].color + '35' }]}>
            <Ionicons name={TIER_CONFIG[trainer.subscriptionTier].icon as any} size={12} color={TIER_CONFIG[trainer.subscriptionTier].color === '#FFD700' ? '#FFD700' : TIER_CONFIG[trainer.subscriptionTier].color === '#E5E4E2' ? '#CCC' : '#7DD3FC'} />
            <Text style={[styles.tierBadgeText, { color: TIER_CONFIG[trainer.subscriptionTier].color === '#FFD700' ? '#FFD700' : TIER_CONFIG[trainer.subscriptionTier].color === '#E5E4E2' ? '#CCC' : '#7DD3FC' }]}>{TIER_CONFIG[trainer.subscriptionTier].label}</Text>
          </View>
          {trainer.categories.slice(0, 2).map((cat, i) => (
            <View key={i} style={styles.categoryTag}><Text style={styles.categoryTagText}>{cat}</Text></View>
          ))}
          {trainer.certifications.length > 0 ? (
            <View style={styles.certTag}><Text style={styles.certTagText}>{trainer.certifications[0]}</Text></View>
          ) : null}
        </View>

        {/* Voir profil hint */}
        <View style={styles.tapHint}>
          <Ionicons name="expand-outline" size={14} color="#FFFFFF" />
          <Text style={styles.tapHintText}>Voir profil</Text>
        </View>

        {/* Info overlaid on gradient */}
        <View style={styles.cardInfo}>
          <View style={styles.cardInfoHeader}>
            <Text style={styles.trainerName} numberOfLines={1}>{trainer.name}</Text>
            <View style={styles.ratingBadge}>
              <FontAwesome name="star" size={13} color={theme.gold} />
              <Text style={styles.ratingText}>{trainer.rating}</Text>
            </View>
          </View>

          <View style={styles.cardDetails}>
            <View style={styles.detailItem}>
              <Ionicons name="location-outline" size={13} color="rgba(255,255,255,0.7)" />
              <Text style={styles.detailText}>{trainer.location}</Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="briefcase-outline" size={13} color="rgba(255,255,255,0.7)" />
              <Text style={styles.detailText}>{trainer.experience} ans d'experience</Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="language-outline" size={13} color="rgba(255,255,255,0.7)" />
              <Text style={styles.detailText}>{trainer.languages.slice(0, 3).join(', ')}</Text>
            </View>
            {trainer.certifications.length > 0 ? (
              <View style={styles.detailItem}>
                <Ionicons name="ribbon-outline" size={13} color="rgba(255,255,255,0.7)" />
                <Text style={styles.detailText}>{trainer.certifications[0]}</Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.trainerBio} numberOfLines={2}>{trainer.bio}</Text>

          <View style={styles.cardFooter}>
            <View style={styles.priceContainer}>
              <Text style={styles.priceValue}>{trainer.dailyRate.toLocaleString('fr-FR')} DH</Text>
              <Text style={styles.priceUnit}> /jour</Text>
            </View>
            <View style={[styles.availabilityBadge, { backgroundColor: availabilityConfig.color + '25' }]}>
              <View style={[styles.availabilityDot, { backgroundColor: availabilityConfig.color }]} />
              <Text style={[styles.availabilityText, { color: availabilityConfig.color }]}>{availabilityConfig.label}</Text>
            </View>
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const responsive = useResponsive();
  const { filteredTrainers, selectedCategory, setSelectedCategory, swipeRight, swipeLeft, superLike, showMatch, lastMatchedTrainer, dismissMatch } = useApp();

  const visibleTrainers = useMemo(() => filteredTrainers.slice(0, config.maxVisibleCards), [filteredTrainers]);

  const cardWidth = responsive.value(responsive.width - 32, Math.min(400, responsive.width - 48), Math.min(420, responsive.width * 0.35));
  const cardHeight = responsive.value(responsive.height * 0.6, responsive.height * 0.62, responsive.height * 0.68);

  const handleTapCard = useCallback((trainerId: string) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    router.push(`/trainer/${trainerId}`);
  }, [router]);

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <WeecoLabBanner />

      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.filterScroll, { paddingHorizontal: responsive.horizontalPadding }]}>
          {config.categories.map((cat) => (
            <Pressable key={cat} style={[styles.filterChip, selectedCategory === cat && styles.filterChipActive]} onPress={() => setSelectedCategory(cat)}>
              <Text style={[styles.filterChipText, selectedCategory === cat && styles.filterChipTextActive]}>{cat}</Text>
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
                onTap={() => handleTapCard(trainer.id)} cardWidth={cardWidth} cardHeight={cardHeight} screenWidth={responsive.width}
              />
            )).reverse()
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="search" size={56} color={theme.textTertiary} />
              <Text style={styles.emptyTitle}>Plus de profils</Text>
              <Text style={styles.emptySubtitle}>Changez vos filtres ou revenez plus tard</Text>
            </View>
          )}
        </View>
      </View>

      {visibleTrainers.length > 0 ? (
        <View style={[styles.actions, { paddingBottom: insets.bottom > 0 ? 4 : 12 }]}>
          <Pressable style={[styles.actionButton, styles.passButton]} onPress={() => { if (visibleTrainers.length > 0) swipeLeft(visibleTrainers[0].id); }}>
            <Ionicons name="close" size={30} color={theme.passGray} />
          </Pressable>
          <Pressable style={[styles.actionButton, styles.superButton]} onPress={() => { if (visibleTrainers.length > 0) superLike(visibleTrainers[0]); }}>
            <FontAwesome name="star" size={24} color={theme.gold} />
          </Pressable>
          <Pressable style={[styles.actionButton, styles.likeButton]} onPress={() => { if (visibleTrainers.length > 0) swipeRight(visibleTrainers[0]); }}>
            <Ionicons name="heart" size={28} color={theme.heartRed} />
          </Pressable>
        </View>
      ) : null}

      {showMatch && lastMatchedTrainer ? <MatchPopup trainer={lastMatchedTrainer} onDismiss={dismissMatch} /> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  filterContainer: { height: 44 },
  filterScroll: { paddingHorizontal: 16, gap: 8, alignItems: 'center' },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: theme.surface, borderWidth: 1.5, borderColor: theme.border },
  filterChipActive: { backgroundColor: theme.primary, borderColor: theme.primary },
  filterChipText: { fontSize: 13, fontWeight: '600', color: theme.textSecondary },
  filterChipTextActive: { color: '#FFFFFF' },
  mainContent: { flex: 1 },
  cardStack: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },

  // Card - full bleed image style
  card: {
    position: 'absolute',
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#1A1D1B',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.2, shadowRadius: 16 },
      android: { elevation: 8 },
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.2, shadowRadius: 16 },
    }),
  },
  cardFullImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E5E7EB',
  },
  cardGradientOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '65%',
  },

  // Swipe overlays
  swipeOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  likeOverlay: { backgroundColor: 'rgba(46, 157, 62, 0.15)' },
  passOverlay: { backgroundColor: 'rgba(239, 68, 68, 0.15)' },
  likeStamp: { borderWidth: 4, borderColor: '#4CB050', borderRadius: 12, paddingHorizontal: 24, paddingVertical: 10, transform: [{ rotate: '-20deg' }] },
  likeStampText: { fontSize: 36, fontWeight: '800', color: '#4CB050', letterSpacing: 3 },
  passStamp: { borderWidth: 4, borderColor: theme.error, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 10, transform: [{ rotate: '20deg' }] },
  passStampText: { fontSize: 36, fontWeight: '800', color: theme.error, letterSpacing: 3 },

  // Top tags on image
  cardTopTags: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    zIndex: 5,
  },
  categoryTag: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  categoryTagText: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  certTag: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  certTagText: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  tierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  tierBadgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },

  // Tap hint
  tapHint: {
    position: 'absolute',
    top: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
    zIndex: 5,
  },
  tapHintText: { fontSize: 11, fontWeight: '600', color: '#FFFFFF' },

  // Card info on gradient
  cardInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 18,
    paddingBottom: 16,
  },
  cardInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  trainerName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    flex: 1,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.25)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
    marginLeft: 8,
  },
  ratingText: { fontSize: 14, fontWeight: '700', color: theme.gold },
  cardDetails: {
    gap: 3,
    marginBottom: 6,
  },
  detailItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  detailText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '500',
  },
  trainerBio: {
    fontSize: 13,
    lineHeight: 18,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 10,
  },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  priceContainer: { flexDirection: 'row', alignItems: 'baseline' },
  priceValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#4CB050',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  priceUnit: { fontSize: 13, fontWeight: '500', color: 'rgba(255,255,255,0.7)' },
  availabilityBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, gap: 5 },
  availabilityDot: { width: 7, height: 7, borderRadius: 3.5 },
  availabilityText: { fontSize: 12, fontWeight: '600' },

  // Action buttons
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20, paddingTop: 10 },
  actionButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.surface,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.12, shadowRadius: 10 },
      android: { elevation: 6 },
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.12, shadowRadius: 10 },
    }),
  },
  passButton: { borderWidth: 2, borderColor: theme.border },
  superButton: { width: 52, height: 52, borderRadius: 26, borderWidth: 2, borderColor: theme.gold + '30' },
  likeButton: { borderWidth: 2, borderColor: theme.heartRed + '30' },

  // Empty state
  emptyState: { alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: theme.textPrimary },
  emptySubtitle: { fontSize: 15, color: theme.textSecondary, textAlign: 'center' },
});

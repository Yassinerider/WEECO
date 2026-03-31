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
import { Trainer } from '../../services/mockData';
import { useResponsive } from '../../hooks/useResponsive';
import MatchPopup from '../../components/feature/MatchPopup';
import { Avatar } from '../../components/ui/Avatar';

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

  return (
    <GestureDetector gesture={composed}>
      <Animated.View style={[styles.card, animatedCardStyle, { zIndex: 100 - index, width: cardWidth, height: cardHeight }]}>
        {/* Gradient Avatar header */}
        <LinearGradient
          colors={[trainer.avatarColor + '25', trainer.avatarColor + '08']}
          style={styles.cardBg}
        >
          <View style={styles.cardAvatarSection}>
            <Avatar initial={trainer.avatarInitial} color={trainer.avatarColor} size={100} fontSize={42} />
          </View>
        </LinearGradient>

        <Animated.View style={[styles.swipeOverlay, styles.likeOverlay, likeOverlayStyle]}>
          <View style={styles.likeStamp}><Text style={styles.likeStampText}>LIKE</Text></View>
        </Animated.View>
        <Animated.View style={[styles.swipeOverlay, styles.passOverlay, passOverlayStyle]}>
          <View style={styles.passStamp}><Text style={styles.passStampText}>PASSER</Text></View>
        </Animated.View>

        <View style={styles.cardTopTags}>
          {trainer.categories.slice(0, 3).map((cat, i) => (
            <View key={i} style={styles.categoryTag}><Text style={styles.categoryTagText}>{cat}</Text></View>
          ))}
        </View>

        <View style={styles.tapHint}>
          <Ionicons name="expand-outline" size={14} color={theme.textSecondary} />
          <Text style={styles.tapHintText}>Voir profil</Text>
        </View>

        <View style={styles.cardInfo}>
          <View style={styles.cardInfoHeader}>
            <Text style={styles.trainerName} numberOfLines={1}>{trainer.name}</Text>
            <View style={styles.ratingBadge}>
              <FontAwesome name="star" size={12} color={theme.gold} />
              <Text style={styles.ratingText}>{trainer.rating}</Text>
            </View>
          </View>
          <Text style={styles.trainerSpecialty} numberOfLines={1}>{trainer.specialty}</Text>
          <View style={styles.cardDetails}>
            <View style={styles.detailItem}>
              <Ionicons name="location-outline" size={13} color={theme.textSecondary} />
              <Text style={styles.detailText}>{trainer.location}</Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="briefcase-outline" size={13} color={theme.textSecondary} />
              <Text style={styles.detailText}>{trainer.experience} ans</Text>
            </View>
          </View>
          <Text style={styles.trainerBio} numberOfLines={2}>{trainer.bio}</Text>
          <View style={styles.cardFooter}>
            <View style={styles.priceContainer}>
              <Text style={styles.priceValue}>{trainer.dailyRate.toLocaleString('fr-FR')} {trainer.currency}</Text>
              <Text style={styles.priceUnit}> /jour</Text>
            </View>
            <View style={[styles.availabilityBadge, { backgroundColor: availabilityConfig.color + '20' }]}>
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
  const cardHeight = responsive.value(responsive.height * 0.55, responsive.height * 0.58, responsive.height * 0.65);

  const handleTapCard = useCallback((trainerId: string) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    router.push(`/trainer/${trainerId}`);
  }, [router]);

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      {/* Header with gradient accent */}
      <View style={[styles.header, { paddingHorizontal: responsive.horizontalPadding }]}>
        <View style={styles.headerLeft}>
          <Image source={require('../../assets/images/weeco-logo.jpeg')} style={styles.logoImage} contentFit="contain" />
          <View>
            <Text style={styles.logo}>WEECO LAB</Text>
          </View>
        </View>
        <Pressable style={styles.filterButton}>
          <Ionicons name="options-outline" size={22} color={theme.primary} />
        </Pressable>
      </View>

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

      {visibleTrainers.length > 0 && (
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
      )}

      {showMatch && lastMatchedTrainer ? <MatchPopup trainer={lastMatchedTrainer} onDismiss={dismissMatch} /> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.backgroundSecondary },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 8 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoImage: { width: 36, height: 36, borderRadius: 10 },
  logo: { fontSize: 22, fontWeight: '800', color: theme.primary, letterSpacing: -0.5 },
  filterButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: theme.backgroundTertiary, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.border },
  filterContainer: { height: 44 },
  filterScroll: { paddingHorizontal: 16, gap: 8, alignItems: 'center' },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: theme.surface, borderWidth: 1.5, borderColor: theme.border },
  filterChipActive: { backgroundColor: theme.primary, borderColor: theme.primary },
  filterChipText: { fontSize: 13, fontWeight: '600', color: theme.textSecondary },
  filterChipTextActive: { color: '#FFFFFF' },
  mainContent: { flex: 1 },
  cardStack: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  card: { position: 'absolute', borderRadius: 20, overflow: 'hidden', backgroundColor: '#FFFFFF', ...theme.shadows.cardElevated },
  cardBg: { width: '100%', height: '100%', justifyContent: 'flex-start', paddingTop: 60, alignItems: 'center' },
  cardAvatarSection: { marginBottom: 8 },
  swipeOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  likeOverlay: { backgroundColor: 'rgba(46, 157, 62, 0.15)' },
  passOverlay: { backgroundColor: 'rgba(239, 68, 68, 0.15)' },
  likeStamp: { borderWidth: 4, borderColor: theme.primary, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 10, transform: [{ rotate: '-20deg' }] },
  likeStampText: { fontSize: 36, fontWeight: '800', color: theme.primary, letterSpacing: 3 },
  passStamp: { borderWidth: 4, borderColor: theme.error, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 10, transform: [{ rotate: '20deg' }] },
  passStampText: { fontSize: 36, fontWeight: '800', color: theme.error, letterSpacing: 3 },
  cardTopTags: { position: 'absolute', top: 16, left: 16, right: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 6, zIndex: 5 },
  categoryTag: { backgroundColor: 'rgba(255,255,255,0.92)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, ...theme.shadows.card },
  categoryTagText: { fontSize: 11, fontWeight: '700', color: theme.primaryDark },
  tapHint: { position: 'absolute', top: 16, right: 16, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.85)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, gap: 4, zIndex: 5 },
  tapHintText: { fontSize: 11, fontWeight: '600', color: theme.textSecondary },
  cardInfo: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 18, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: theme.borderLight },
  cardInfoHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 },
  trainerName: { fontSize: 22, fontWeight: '700', color: theme.textPrimary, flex: 1 },
  ratingBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFBEB', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, gap: 4, marginLeft: 8 },
  ratingText: { fontSize: 14, fontWeight: '700', color: theme.textPrimary },
  trainerSpecialty: { fontSize: 14, fontWeight: '500', color: theme.primary, marginBottom: 8 },
  cardDetails: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 8 },
  detailItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  detailText: { fontSize: 12, color: theme.textSecondary, fontWeight: '500' },
  trainerBio: { fontSize: 13, lineHeight: 18, color: theme.textSecondary, marginBottom: 10 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  priceContainer: { flexDirection: 'row', alignItems: 'baseline' },
  priceValue: { fontSize: 18, fontWeight: '800', color: theme.primaryDark },
  priceUnit: { fontSize: 13, fontWeight: '500', color: theme.textSecondary },
  availabilityBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, gap: 5 },
  availabilityDot: { width: 7, height: 7, borderRadius: 3.5 },
  availabilityText: { fontSize: 12, fontWeight: '600' },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20, paddingTop: 10 },
  actionButton: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', ...theme.shadows.cardElevated },
  passButton: { borderWidth: 2, borderColor: '#E5E7EB' },
  superButton: { width: 52, height: 52, borderRadius: 26, borderWidth: 2, borderColor: theme.gold + '30' },
  likeButton: { borderWidth: 2, borderColor: theme.heartRed + '30' },
  emptyState: { alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: theme.textPrimary },
  emptySubtitle: { fontSize: 15, color: theme.textSecondary, textAlign: 'center' },
});

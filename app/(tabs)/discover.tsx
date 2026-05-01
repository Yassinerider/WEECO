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
  trainer, isTop, index, onSwipeLeft, onSwipeRight, onSuperLike, onTap, cardWidth, cardHeight, screenWidth, t, isGlass, isDark, accentColor,
}: {
  trainer: Trainer; isTop: boolean; index: number; onSwipeLeft: () => void; onSwipeRight: () => void; onSuperLike: () => void; onTap: () => void; cardWidth: number; cardHeight: number; screenWidth: number; t: (key: string) => string; isGlass: boolean; isDark: boolean; accentColor: string;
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

  const avatarSource = trainer.localAvatar ? trainer.localAvatar : trainer.photoUrl ? { uri: trainer.photoUrl } : null;
  const swipeCardR = isGlass ? 30 : 20;

  // Card frame with thick metallic border effect
  const cardBorderStyle = isGlass ? {
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.50)',
    borderTopColor: 'rgba(255,255,255,0.60)',
  } : {
    borderWidth: 2.5,
    borderTopColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.80)',
    borderLeftColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.65)',
    borderRightColor: isDark ? 'rgba(0,0,0,0.25)' : 'rgba(140,155,175,0.40)',
    borderBottomColor: isDark ? 'rgba(0,0,0,0.30)' : 'rgba(130,145,165,0.45)',
  };

  return (
    <GestureDetector gesture={composed}>
      <Animated.View style={[cardStyles.card, animatedCardStyle, {
        zIndex: 100 - index, width: cardWidth, height: cardHeight, borderRadius: swipeCardR,
        ...cardBorderStyle,
        ...Platform.select({
          ios: { shadowColor: isDark ? '#000' : '#5A6878', shadowOffset: { width: 4, height: 8 }, shadowOpacity: isDark ? 0.5 : 0.35, shadowRadius: 20 },
          android: { elevation: 12 },
          default: { shadowColor: '#5A6878', shadowOffset: { width: 4, height: 8 }, shadowOpacity: 0.35, shadowRadius: 20 },
        }),
      }]}>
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
        <View style={cardStyles.detailItem}><Ionicons name="location-outline" size={13} color="rgba(255,255,255,0.7)" /><Text style={cardStyles.detailText}>{trainer.location}</Text></View>
        <View style={cardStyles.detailItem}><Ionicons name="briefcase-outline" size={13} color="rgba(255,255,255,0.7)" /><Text style={cardStyles.detailText}>{trainer.experience} {t('discover.yearsExp')}</Text></View>
        <View style={cardStyles.detailItem}><Ionicons name="language-outline" size={13} color="rgba(255,255,255,0.7)" /><Text style={cardStyles.detailText}>{trainer.languages.slice(0, 3).join(', ')}</Text></View>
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

// ── 3D Metallic Action Button ──
function MetallicActionButton({
  icon, iconColor, gradientColors, size, onPress, iconSize, glowColor,
}: {
  icon: string; iconColor: string; gradientColors: string[]; size: number; onPress: () => void; iconSize: number; glowColor?: string;
}) {
  return (
    <Pressable
      style={({ pressed }) => [{
        width: size, height: size, borderRadius: size / 2, overflow: 'hidden',
        ...Platform.select({
          ios: { shadowColor: glowColor || '#000', shadowOffset: { width: 2, height: 5 }, shadowOpacity: 0.35, shadowRadius: 12 },
          android: { elevation: 10 },
          default: { shadowColor: glowColor || '#000', shadowOffset: { width: 2, height: 5 }, shadowOpacity: 0.35, shadowRadius: 12 },
        }),
      }, pressed && { opacity: 0.85, transform: [{ scale: 0.93 }] }]}
      onPress={onPress}
    >
      <LinearGradient
        colors={gradientColors as any}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{ width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', borderRadius: size / 2, position: 'relative' }}
      >
        {/* 3D gloss highlight on top half */}
        <View style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: '48%',
          backgroundColor: 'rgba(255,255,255,0.22)', borderTopLeftRadius: size / 2, borderTopRightRadius: size / 2,
        }} />
        {/* Metallic border */}
        <View style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          borderRadius: size / 2,
          borderTopWidth: 2, borderLeftWidth: 1.5, borderRightWidth: 0.5, borderBottomWidth: 0.5,
          borderTopColor: 'rgba(255,255,255,0.40)',
          borderLeftColor: 'rgba(255,255,255,0.25)',
          borderRightColor: 'rgba(0,0,0,0.15)',
          borderBottomColor: 'rgba(0,0,0,0.20)',
        }} />
        <Ionicons name={icon as any} size={iconSize} color={iconColor} style={{ zIndex: 1 }} />
      </LinearGradient>
    </Pressable>
  );
}

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const responsive = useResponsive();
  const { colors, isDark, isGlass, isDarkGlass, accent } = useTheme();
  const { t } = useLanguage();
  const { filteredTrainers, selectedCategory, setSelectedCategory, swipeRight, swipeLeft, superLike, showMatch, lastMatchedTrainer, dismissMatch } = useApp();

  const visibleTrainers = useMemo(() => filteredTrainers.slice(0, config.maxVisibleCards), [filteredTrainers]);

  const cardWidth = responsive.value(responsive.width - 32, Math.min(400, responsive.width - 48), Math.min(420, responsive.width * 0.35));
  const cardHeight = responsive.value(responsive.height * 0.58, responsive.height * 0.60, responsive.height * 0.66);

  const handleTapCard = useCallback((trainerId: string) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    router.push(`/trainer/${trainerId}`);
  }, [router]);

  const chipR = isGlass ? 24 : 16;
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
                    borderColor: isDarkGlass ? 'rgba(255,255,255,0.08)' : isDark ? colors.border : isGlass ? 'rgba(255,255,255,0.55)' : colors.border,
                    borderWidth: 1.5,
                    borderTopColor: isDarkGlass ? 'rgba(255,255,255,0.10)' : isDark ? 'rgba(255,255,255,0.04)' : isGlass ? 'rgba(255,255,255,0.60)' : 'rgba(255,255,255,0.70)',
                    borderLeftColor: isDarkGlass ? 'rgba(255,255,255,0.08)' : isDark ? 'rgba(255,255,255,0.02)' : isGlass ? 'rgba(255,255,255,0.50)' : 'rgba(255,255,255,0.55)',
                    borderRightColor: isDarkGlass ? 'rgba(255,255,255,0.04)' : isDark ? colors.border : isGlass ? 'rgba(200,210,225,0.25)' : 'rgba(160,170,185,0.30)',
                    borderBottomColor: isDarkGlass ? 'rgba(255,255,255,0.03)' : isDark ? colors.border : isGlass ? 'rgba(195,208,225,0.28)' : 'rgba(150,162,178,0.35)',
                    borderRadius: chipR,
                  },
                  selectedCategory === cat && { backgroundColor: accent.primary, borderColor: accent.primary, borderTopColor: accent.light, borderLeftColor: accent.light, borderRightColor: accent.dark, borderBottomColor: accent.dark },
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
                  onTap={() => handleTapCard(trainer.id)} cardWidth={cardWidth} cardHeight={cardHeight} screenWidth={responsive.width} t={t} isGlass={isGlass} isDark={isDark} accentColor={accent.primary}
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

        {/* 3D Metallic Action Buttons */}
        {visibleTrainers.length > 0 ? (
          <View style={[styles.actions, { paddingBottom: actionsPaddingBottom }]}>
            <MetallicActionButton
              icon="close"
              iconColor={isDark ? '#888' : '#6A7080'}
              gradientColors={isDark ? ['#3A3D3B', '#2A2D2B', '#1E2120'] : ['#E8ECF2', '#D8DEE6', '#C4CCD8', '#B8C2CE']}
              size={62}
              iconSize={26}
              onPress={() => { if (visibleTrainers.length > 0) swipeLeft(visibleTrainers[0].id); }}
            />
            <MetallicActionButton
              icon="heart"
              iconColor="#FFFFFF"
              gradientColors={[accent.light, accent.primary, accent.dark, accent.dark]}
              size={72}
              iconSize={28}
              glowColor={accent.dark}
              onPress={() => { if (visibleTrainers.length > 0) swipeRight(visibleTrainers[0]); }}
            />
            <MetallicActionButton
              icon="star"
              iconColor="#4CB050"
              gradientColors={isDark ? ['#3A3D3B', '#2A2D2B', '#1E2120'] : ['#E8ECF2', '#D8DEE6', '#C4CCD8', '#B8C2CE']}
              size={62}
              iconSize={22}
              onPress={() => { if (visibleTrainers.length > 0) superLike(visibleTrainers[0]); }}
            />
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
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 22, paddingTop: 10 },
});

const cardStyles = StyleSheet.create({
  card: {
    position: 'absolute', overflow: 'hidden', backgroundColor: '#1A1D1B',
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

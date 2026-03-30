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
import { Ionicons, MaterialIcons, FontAwesome } from '@expo/vector-icons';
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
import { theme } from '../../constants/theme';
import { config } from '../../constants/config';
import { useApp } from '../../contexts/AppContext';
import { Trainer } from '../../services/mockData';
import { useResponsive } from '../../hooks/useResponsive';
import MatchPopup from '../../components/feature/MatchPopup';

const SWIPE_THRESHOLD = 120;

function SwipeCard({
  trainer,
  isTop,
  index,
  onSwipeLeft,
  onSwipeRight,
  onSuperLike,
  onTap,
  cardWidth,
  cardHeight,
  screenWidth,
}: {
  trainer: Trainer;
  isTop: boolean;
  index: number;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onSuperLike: () => void;
  onTap: () => void;
  cardWidth: number;
  cardHeight: number;
  screenWidth: number;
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

  const tapGesture = Gesture.Tap()
    .enabled(isTop)
    .onEnd(() => {
      runOnJS(onTap)();
    });

  const panGesture = Gesture.Pan()
    .enabled(isTop)
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY * 0.5;
    })
    .onEnd((event) => {
      if (event.translationX > SWIPE_THRESHOLD) {
        translateX.value = withTiming(screenWidth * 1.5, { duration: 300 }, () => {
          runOnJS(handleSwipeComplete)('right');
        });
      } else if (event.translationX < -SWIPE_THRESHOLD) {
        translateX.value = withTiming(-screenWidth * 1.5, { duration: 300 }, () => {
          runOnJS(handleSwipeComplete)('left');
        });
      } else {
        translateX.value = withSpring(0, { damping: 15, stiffness: 150 });
        translateY.value = withSpring(0, { damping: 15, stiffness: 150 });
      }
    });

  const composed = Gesture.Race(panGesture, tapGesture);

  const animatedCardStyle = useAnimatedStyle(() => {
    const rotation = interpolate(
      translateX.value,
      [-screenWidth, 0, screenWidth],
      [-18, 0, 18],
      Extrapolation.CLAMP
    );
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: isTop ? translateY.value : cardTranslateY.value },
        { rotate: `${rotation}deg` },
        { scale: cardScale.value },
      ],
    };
  });

  const likeOverlayStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, SWIPE_THRESHOLD], [0, 1], Extrapolation.CLAMP),
  }));

  const passOverlayStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-SWIPE_THRESHOLD, 0], [1, 0], Extrapolation.CLAMP),
  }));

  const availabilityConfig = config.availabilityStatuses[trainer.availability];

  return (
    <GestureDetector gesture={composed}>
      <Animated.View style={[
        styles.card,
        animatedCardStyle,
        { zIndex: 100 - index, width: cardWidth, height: cardHeight },
      ]}>
        <Image
          source={{ uri: trainer.photoUrl }}
          style={styles.cardImage}
          contentFit="cover"
          transition={300}
        />
        
        <View style={styles.cardGradient} />

        <Animated.View style={[styles.swipeOverlay, styles.likeOverlay, likeOverlayStyle]}>
          <View style={styles.likeStamp}>
            <Text style={styles.likeStampText}>LIKE</Text>
          </View>
        </Animated.View>

        <Animated.View style={[styles.swipeOverlay, styles.passOverlay, passOverlayStyle]}>
          <View style={styles.passStamp}>
            <Text style={styles.passStampText}>PASSER</Text>
          </View>
        </Animated.View>

        <View style={styles.cardTopTags}>
          {trainer.categories.slice(0, 3).map((cat, i) => (
            <View key={i} style={styles.categoryTag}>
              <Text style={styles.categoryTagText}>{cat}</Text>
            </View>
          ))}
        </View>

        <View style={styles.tapHint}>
          <Ionicons name="expand-outline" size={14} color="rgba(255,255,255,0.8)" />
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
              <Ionicons name="location-outline" size={13} color="rgba(255,255,255,0.7)" />
              <Text style={styles.detailText}>{trainer.location}</Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="briefcase-outline" size={13} color="rgba(255,255,255,0.7)" />
              <Text style={styles.detailText}>{trainer.experience} ans</Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="language-outline" size={13} color="rgba(255,255,255,0.7)" />
              <Text style={styles.detailText}>{trainer.languages.slice(0, 2).join(', ')}</Text>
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

          {trainer.certifications.length > 0 && (
            <View style={styles.certRow}>
              <Ionicons name="ribbon-outline" size={12} color="rgba(255,255,255,0.6)" />
              <Text style={styles.certText} numberOfLines={1}>
                {trainer.certifications.slice(0, 2).join(' · ')}
              </Text>
            </View>
          )}
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const responsive = useResponsive();
  const {
    filteredTrainers,
    selectedCategory,
    setSelectedCategory,
    swipeRight,
    swipeLeft,
    superLike,
    showMatch,
    lastMatchedTrainer,
    dismissMatch,
  } = useApp();

  const visibleTrainers = useMemo(
    () => filteredTrainers.slice(0, config.maxVisibleCards),
    [filteredTrainers]
  );

  // Responsive card dimensions
  const cardWidth = responsive.value(
    responsive.width - 32,
    Math.min(400, responsive.width - 48),
    Math.min(420, responsive.width * 0.35)
  );
  const cardHeight = responsive.value(
    responsive.height * 0.55,
    responsive.height * 0.58,
    responsive.height * 0.65
  );

  const handleTapCard = useCallback((trainerId: string) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    router.push(`/trainer/${trainerId}`);
  }, [router]);

  const handleButtonSwipeLeft = useCallback(() => {
    if (visibleTrainers.length > 0) {
      if (Platform.OS !== 'web') Haptics.selectionAsync();
      swipeLeft(visibleTrainers[0].id);
    }
  }, [visibleTrainers, swipeLeft]);

  const handleButtonSwipeRight = useCallback(() => {
    if (visibleTrainers.length > 0) {
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      swipeRight(visibleTrainers[0]);
    }
  }, [visibleTrainers, swipeRight]);

  const handleButtonSuperLike = useCallback(() => {
    if (visibleTrainers.length > 0) {
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      superLike(visibleTrainers[0]);
    }
  }, [visibleTrainers, superLike]);

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: responsive.horizontalPadding }]}>
        <View style={styles.headerLeft}>
          <Image source={require('../../assets/images/weeco-logo.jpeg')} style={styles.logoImage} contentFit="contain" />
          <Text style={styles.logo}>WEECO</Text>
        </View>
        {responsive.isDesktop && (
          <Text style={styles.desktopSubtitle}>Plateforme B2B de matching formateurs</Text>
        )}
        <Pressable style={styles.filterButton}>
          <Ionicons name="options-outline" size={22} color={theme.textPrimary} />
        </Pressable>
      </View>

      {/* Category Filter */}
      <View style={styles.filterContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.filterScroll, { paddingHorizontal: responsive.horizontalPadding }]}
        >
          {config.categories.map((cat) => (
            <Pressable
              key={cat}
              style={[
                styles.filterChip,
                selectedCategory === cat && styles.filterChipActive,
              ]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[
                styles.filterChipText,
                selectedCategory === cat && styles.filterChipTextActive,
              ]}>
                {cat}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Main content area - Desktop: side by side */}
      <View style={[styles.mainContent, responsive.isDesktop && styles.mainContentDesktop]}>
        {/* Card Stack */}
        <View style={[styles.cardStack, responsive.isDesktop && styles.cardStackDesktop]}>
          {visibleTrainers.length > 0 ? (
            visibleTrainers.map((trainer, index) => (
              <SwipeCard
                key={trainer.id}
                trainer={trainer}
                isTop={index === 0}
                index={index}
                onSwipeLeft={() => swipeLeft(trainer.id)}
                onSwipeRight={() => swipeRight(trainer)}
                onSuperLike={() => superLike(trainer)}
                onTap={() => handleTapCard(trainer.id)}
                cardWidth={cardWidth}
                cardHeight={cardHeight}
                screenWidth={responsive.width}
              />
            )).reverse()
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="search" size={56} color={theme.textTertiary} />
              <Text style={styles.emptyTitle}>Plus de profils</Text>
              <Text style={styles.emptySubtitle}>
                Changez vos filtres ou revenez plus tard
              </Text>
            </View>
          )}
        </View>

        {/* Desktop sidebar info */}
        {responsive.isDesktop && visibleTrainers.length > 0 && (
          <View style={styles.desktopSidebar}>
            <View style={styles.sidebarCard}>
              <Text style={styles.sidebarTitle}>Profil en cours</Text>
              <View style={styles.sidebarDivider} />
              <Text style={styles.sidebarName}>{visibleTrainers[0].name}</Text>
              <Text style={styles.sidebarSpecialty}>{visibleTrainers[0].specialty}</Text>
              <View style={styles.sidebarDetail}>
                <Ionicons name="location" size={16} color={theme.primary} />
                <Text style={styles.sidebarDetailText}>{visibleTrainers[0].location}</Text>
              </View>
              <View style={styles.sidebarDetail}>
                <Ionicons name="briefcase" size={16} color={theme.primary} />
                <Text style={styles.sidebarDetailText}>{visibleTrainers[0].experience} ans d'expérience</Text>
              </View>
              <View style={styles.sidebarDetail}>
                <FontAwesome name="star" size={16} color={theme.gold} />
                <Text style={styles.sidebarDetailText}>{visibleTrainers[0].rating} ({visibleTrainers[0].reviewCount} avis)</Text>
              </View>
              <Text style={styles.sidebarBio}>{visibleTrainers[0].bio}</Text>
              <View style={styles.sidebarCerts}>
                {visibleTrainers[0].certifications.map((cert, i) => (
                  <View key={i} style={styles.sidebarCertChip}>
                    <Ionicons name="ribbon" size={12} color={theme.primary} />
                    <Text style={styles.sidebarCertText}>{cert}</Text>
                  </View>
                ))}
              </View>
              <Pressable
                style={styles.sidebarViewButton}
                onPress={() => handleTapCard(visibleTrainers[0].id)}
              >
                <Text style={styles.sidebarViewButtonText}>Voir le profil complet</Text>
                <Ionicons name="arrow-forward" size={16} color={theme.primary} />
              </Pressable>
            </View>
            <Text style={styles.sidebarHint}>
              {filteredTrainers.length} formateurs disponibles
            </Text>
          </View>
        )}
      </View>

      {/* Action Buttons */}
      {visibleTrainers.length > 0 && (
        <View style={[styles.actions, { paddingBottom: insets.bottom > 0 ? 4 : 12 }]}>
          <Pressable style={[styles.actionButton, styles.passButton]} onPress={handleButtonSwipeLeft}>
            <Ionicons name="close" size={30} color={theme.passGray} />
          </Pressable>
          <Pressable style={[styles.actionButton, styles.superButton]} onPress={handleButtonSuperLike}>
            <FontAwesome name="star" size={24} color={theme.starBlue} />
          </Pressable>
          <Pressable style={[styles.actionButton, styles.likeButton]} onPress={handleButtonSwipeRight}>
            <Ionicons name="heart" size={28} color={theme.heartRed} />
          </Pressable>
        </View>
      )}

      {/* Match Popup */}
      {showMatch && lastMatchedTrainer && (
        <MatchPopup trainer={lastMatchedTrainer} onDismiss={dismissMatch} />
      )}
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoImage: {
    width: 32,
    height: 32,
    borderRadius: 8,
  },
  logo: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.primary,
    letterSpacing: -0.5,
  },
  desktopSubtitle: {
    fontSize: 14,
    color: theme.textSecondary,
    fontWeight: '500',
  },
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.card,
  },
  filterContainer: {
    height: 44,
  },
  filterScroll: {
    paddingHorizontal: 16,
    gap: 8,
    alignItems: 'center',
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  filterChipActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.textSecondary,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  mainContent: {
    flex: 1,
  },
  mainContentDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 32,
  },
  cardStack: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  cardStackDesktop: {
    flex: 0,
    paddingHorizontal: 0,
  },
  card: {
    position: 'absolute',
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#1a1a1a',
    ...theme.shadows.cardElevated,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  cardGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '65%',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  swipeOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  likeOverlay: {
    backgroundColor: 'rgba(46, 157, 62, 0.15)',
  },
  passOverlay: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  likeStamp: {
    borderWidth: 4,
    borderColor: theme.primary,
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 10,
    transform: [{ rotate: '-20deg' }],
  },
  likeStampText: {
    fontSize: 36,
    fontWeight: '800',
    color: theme.primary,
    letterSpacing: 3,
  },
  passStamp: {
    borderWidth: 4,
    borderColor: theme.error,
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 10,
    transform: [{ rotate: '20deg' }],
  },
  passStampText: {
    fontSize: 36,
    fontWeight: '800',
    color: theme.error,
    letterSpacing: 3,
  },
  cardTopTags: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    zIndex: 5,
  },
  categoryTag: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  categoryTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.textPrimary,
  },
  tapHint: {
    position: 'absolute',
    top: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
    zIndex: 5,
  },
  tapHintText: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
  },
  cardInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 18,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  cardInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  trainerName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    flex: 1,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
    marginLeft: 8,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  trainerSpecialty: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 8,
  },
  cardDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '500',
  },
  trainerBio: {
    fontSize: 13,
    lineHeight: 18,
    color: 'rgba(255,255,255,0.65)',
    marginBottom: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  priceUnit: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.6)',
  },
  availabilityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 5,
  },
  availabilityDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  availabilityText: {
    fontSize: 12,
    fontWeight: '600',
  },
  certRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  certText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '500',
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    paddingTop: 10,
  },
  actionButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    ...theme.shadows.cardElevated,
  },
  passButton: {
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  superButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: theme.starBlue + '30',
  },
  likeButton: {
    borderWidth: 2,
    borderColor: theme.heartRed + '30',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.textPrimary,
  },
  emptySubtitle: {
    fontSize: 15,
    color: theme.textSecondary,
    textAlign: 'center',
  },
  // Desktop sidebar
  desktopSidebar: {
    width: 340,
    paddingTop: 16,
  },
  sidebarCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    ...theme.shadows.cardElevated,
  },
  sidebarTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  sidebarDivider: {
    height: 1,
    backgroundColor: theme.borderLight,
    marginVertical: 12,
  },
  sidebarName: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.textPrimary,
  },
  sidebarSpecialty: {
    fontSize: 14,
    color: theme.primary,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 14,
  },
  sidebarDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  sidebarDetailText: {
    fontSize: 14,
    color: theme.textSecondary,
    fontWeight: '500',
  },
  sidebarBio: {
    fontSize: 14,
    lineHeight: 21,
    color: theme.textSecondary,
    marginTop: 10,
    marginBottom: 14,
  },
  sidebarCerts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 16,
  },
  sidebarCertChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.backgroundTertiary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 4,
  },
  sidebarCertText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.primaryDark,
  },
  sidebarViewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: theme.primary,
    borderRadius: 12,
    paddingVertical: 12,
    gap: 8,
  },
  sidebarViewButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.primary,
  },
  sidebarHint: {
    textAlign: 'center',
    fontSize: 13,
    color: theme.textTertiary,
    marginTop: 12,
  },
});

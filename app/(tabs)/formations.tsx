import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  FlatList,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, FontAwesome } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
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
import { theme } from '../../constants/theme';
import { useApp } from '../../contexts/AppContext';
import { useResponsive } from '../../hooks/useResponsive';
import { Avatar } from '../../components/ui/Avatar';
import { formations, Formation, FORMATION_CATEGORIES, getFormationsByCategory, getPopularFormations } from '../../services/formationsData';
import { Trainer } from '../../services/mockData';
import MatchPopup from '../../components/feature/MatchPopup';
import { WeecoLabBanner } from '../../components/ui/WeecoLabBanner';
import { GradientBackground } from '../../components/layout/GradientBackground';

type ViewMode = 'all' | 'filter';
const SWIPE_THRESHOLD = 100;

// ---- MINI SWIPE CARD for trainers within a formation ----
function TrainerSwipeCard({
  trainer,
  isTop,
  index,
  onSwipeLeft,
  onSwipeRight,
  onTap,
  cardWidth,
}: {
  trainer: Trainer;
  isTop: boolean;
  index: number;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onTap: () => void;
  cardWidth: number;
}) {
  const translateX = useSharedValue(0);
  const cardScale = useSharedValue(isTop ? 1 : 0.94 - index * 0.03);
  const cardTranslateY = useSharedValue(isTop ? 0 : index * 6);

  const [dimensions, setDimensions] = useState({ width: 375 });
  useEffect(() => {
    const update = () => setDimensions(Dimensions.get('window'));
    update();
    const sub = Dimensions.addEventListener('change', update);
    return () => sub?.remove();
  }, []);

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
    .onUpdate((event) => { translateX.value = event.translationX; })
    .onEnd((event) => {
      if (event.translationX > SWIPE_THRESHOLD) {
        translateX.value = withTiming(dimensions.width * 1.5, { duration: 300 }, () => { runOnJS(handleSwipeComplete)('right'); });
      } else if (event.translationX < -SWIPE_THRESHOLD) {
        translateX.value = withTiming(-dimensions.width * 1.5, { duration: 300 }, () => { runOnJS(handleSwipeComplete)('left'); });
      } else {
        translateX.value = withSpring(0, { damping: 15, stiffness: 150 });
      }
    });

  const composed = Gesture.Race(panGesture, tapGesture);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: isTop ? 0 : cardTranslateY.value },
      { rotate: `${interpolate(translateX.value, [-dimensions.width, 0, dimensions.width], [-12, 0, 12], Extrapolation.CLAMP)}deg` },
      { scale: cardScale.value },
    ],
  }));

  const likeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, SWIPE_THRESHOLD], [0, 1], Extrapolation.CLAMP),
  }));
  const passStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-SWIPE_THRESHOLD, 0], [1, 0], Extrapolation.CLAMP),
  }));

  return (
    <GestureDetector gesture={composed}>
      <Animated.View style={[styles.trainerCard, animStyle, { zIndex: 100 - index, width: cardWidth }]}>
        <LinearGradient
          colors={[trainer.avatarColor + '20', trainer.avatarColor + '06']}
          style={styles.trainerCardGradient}
        >
          <Avatar initial={trainer.avatarInitial} color={trainer.avatarColor} size={72} fontSize={28} name={trainer.name} photoUrl={trainer.photoUrl} localAvatar={trainer.localAvatar} />
        </LinearGradient>

        <Animated.View style={[styles.miniOverlay, styles.miniLikeOverlay, likeStyle]}>
          <Text style={styles.miniStampText}>MATCH</Text>
        </Animated.View>
        <Animated.View style={[styles.miniOverlay, styles.miniPassOverlay, passStyle]}>
          <Text style={[styles.miniStampText, { color: theme.error }]}>PASSER</Text>
        </Animated.View>

        <View style={styles.trainerCardInfo}>
          <View style={styles.trainerCardHeader}>
            <Text style={styles.trainerCardName} numberOfLines={1}>{trainer.name}</Text>
            <View style={styles.trainerRatingBadge}>
              <FontAwesome name="star" size={10} color={theme.gold} />
              <Text style={styles.trainerRatingText}>{trainer.rating}</Text>
            </View>
          </View>
          <Text style={styles.trainerCardSpecialty} numberOfLines={1}>{trainer.specialty}</Text>
          <View style={styles.trainerCardMeta}>
            <View style={styles.trainerMetaItem}>
              <Ionicons name="location-outline" size={11} color={theme.textSecondary} />
              <Text style={styles.trainerMetaText}>{trainer.location}</Text>
            </View>
            <View style={styles.trainerMetaItem}>
              <Ionicons name="briefcase-outline" size={11} color={theme.textSecondary} />
              <Text style={styles.trainerMetaText}>{trainer.experience} ans</Text>
            </View>
          </View>
          <View style={styles.trainerCardFooter}>
            <Text style={styles.trainerPrice}>{trainer.dailyRate.toLocaleString('fr-FR')} DH/jour</Text>
            <Text style={styles.trainerTap}>Voir profil</Text>
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

// ---- TRAINER STACK within a formation detail ----
function TrainerStack({
  formationTrainers,
  cardWidth,
  onMatch,
}: {
  formationTrainers: Trainer[];
  cardWidth: number;
  onMatch: (trainer: Trainer) => void;
}) {
  const router = useRouter();
  const [remaining, setRemaining] = useState<Trainer[]>(formationTrainers);

  useEffect(() => {
    setRemaining(formationTrainers);
  }, [formationTrainers]);

  const visible = useMemo(() => remaining.slice(0, 3), [remaining]);

  const handleSwipeRight = useCallback((trainer: Trainer) => {
    setRemaining(prev => prev.filter(t => t.id !== trainer.id));
    onMatch(trainer);
  }, [onMatch]);

  const handleSwipeLeft = useCallback((trainerId: string) => {
    setRemaining(prev => prev.filter(t => t.id !== trainerId));
  }, []);

  if (visible.length === 0) {
    return (
      <View style={styles.trainerStackEmpty}>
        <Ionicons name="checkmark-circle" size={40} color={theme.primary} />
        <Text style={styles.trainerStackEmptyText}>Tous les formateurs ont ete consultes</Text>
        <Pressable style={styles.resetButton} onPress={() => setRemaining(formationTrainers)}>
          <Ionicons name="refresh" size={16} color={theme.primary} />
          <Text style={styles.resetButtonText}>Recommencer</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.trainerStackContainer}>
      <Text style={styles.trainerStackLabel}>
        <Ionicons name="swap-horizontal" size={14} color={theme.textSecondary} /> Swipez pour choisir ({remaining.length} formateurs)
      </Text>
      <View style={[styles.trainerStack, { height: 260 }]}>
        {visible.map((trainer, idx) => (
          <TrainerSwipeCard
            key={trainer.id}
            trainer={trainer}
            isTop={idx === 0}
            index={idx}
            onSwipeLeft={() => handleSwipeLeft(trainer.id)}
            onSwipeRight={() => handleSwipeRight(trainer)}
            onTap={() => router.push(`/trainer/${trainer.id}`)}
            cardWidth={cardWidth}
          />
        )).reverse()}
      </View>
      <View style={styles.trainerStackActions}>
        <Pressable style={styles.trainerActionBtn} onPress={() => { if (visible[0]) handleSwipeLeft(visible[0].id); }}>
          <Ionicons name="close" size={22} color={theme.passGray} />
        </Pressable>
        <Pressable style={[styles.trainerActionBtn, styles.trainerLikeBtn]} onPress={() => { if (visible[0]) handleSwipeRight(visible[0]); }}>
          <Ionicons name="heart" size={20} color={theme.heartRed} />
        </Pressable>
      </View>
    </View>
  );
}

// ---- FORMATION DETAIL CARD ----
function FormationDetailCard({
  formation,
  onBack,
  cardWidth,
  onMatch,
}: {
  formation: Formation;
  onBack: () => void;
  cardWidth: number;
  onMatch: (trainer: Trainer) => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 80 }} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <LinearGradient
        colors={[formation.color + '20', formation.color + '08']}
        style={styles.detailHeader}
      >
        <Pressable style={styles.detailBackBtn} onPress={onBack}>
          <Ionicons name="arrow-back" size={22} color={theme.textPrimary} />
        </Pressable>
        <View style={[styles.detailIconBg, { backgroundColor: formation.color + '20' }]}>
          <Ionicons name={formation.icon as any} size={36} color={formation.color} />
        </View>
        <Text style={styles.detailTitle}>{formation.title}</Text>
        <View style={styles.detailBadges}>
          <View style={[styles.detailBadge, { backgroundColor: formation.color + '15' }]}>
            <Ionicons name="time" size={12} color={formation.color} />
            <Text style={[styles.detailBadgeText, { color: formation.color }]}>{formation.duration}</Text>
          </View>
          <View style={[styles.detailBadge, { backgroundColor: formation.color + '15' }]}>
            <Ionicons name="school" size={12} color={formation.color} />
            <Text style={[styles.detailBadgeText, { color: formation.color }]}>{formation.level}</Text>
          </View>
          <View style={[styles.detailBadge, { backgroundColor: '#FFFBEB' }]}>
            <Text style={[styles.detailBadgeText, { color: theme.gold, fontWeight: '700' }]}>
              {formation.price.min.toLocaleString('fr-FR')}-{formation.price.max.toLocaleString('fr-FR')} DH
            </Text>
          </View>
        </View>
      </LinearGradient>

      {/* Description */}
      <View style={styles.detailSection}>
        <Text style={styles.detailSectionTitle}>Description</Text>
        <Text style={styles.detailDescription}>{formation.description}</Text>
      </View>

      {/* Objectives */}
      <View style={styles.detailSection}>
        <Text style={styles.detailSectionTitle}>Objectifs</Text>
        {formation.objectives.map((obj, i) => (
          <View key={i} style={styles.objectiveItem}>
            <View style={[styles.objectiveDot, { backgroundColor: formation.color }]} />
            <Text style={styles.objectiveText}>{obj}</Text>
          </View>
        ))}
      </View>

      {/* Trainer Swipe Stack */}
      <View style={styles.detailSection}>
        <Text style={styles.detailSectionTitle}>Formateurs disponibles</Text>
        <TrainerStack
          formationTrainers={formation.trainers}
          cardWidth={cardWidth}
          onMatch={onMatch}
        />
      </View>
    </ScrollView>
  );
}

// ---- MAIN SCREEN ----
export default function FormationsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const responsive = useResponsive();
  const { swipeRight, showMatch, lastMatchedTrainer, dismissMatch } = useApp();
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedFormation, setSelectedFormation] = useState<Formation | null>(null);

  const displayedFormations = useMemo(() => {
    return getFormationsByCategory(selectedCategory);
  }, [selectedCategory]);

  const popularFormations = useMemo(() => getPopularFormations(), []);

  const cardWidth = responsive.value(
    Math.max(1, responsive.width - 64),
    Math.min(340, responsive.width - 80),
    Math.min(360, responsive.width * 0.3)
  );

  const handleMatch = useCallback((trainer: Trainer) => {
    swipeRight(trainer);
  }, [swipeRight]);

  // If a formation is selected, show detail view
  if (selectedFormation) {
    return (
      <GradientBackground>
      <SafeAreaView edges={['top']} style={styles.container}>
        <WeecoLabBanner />
        <FormationDetailCard
          formation={selectedFormation}
          onBack={() => setSelectedFormation(null)}
          cardWidth={cardWidth}
          onMatch={handleMatch}
        />
        {showMatch && lastMatchedTrainer ? <MatchPopup trainer={lastMatchedTrainer} onDismiss={dismissMatch} /> : null}
      </SafeAreaView>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
    <SafeAreaView edges={['top']} style={styles.container}>
      <WeecoLabBanner />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={responsive.isDesktop ? { maxWidth: 960, width: '100%', alignSelf: 'center' } : undefined}>
          {/* Header */}
          <View
            style={styles.headerGradient}
          >
            <View style={styles.headerIconBg}>
              <Ionicons name="school" size={32} color={theme.primary} />
            </View>
            <Text style={styles.headerTitle}>Formations</Text>
            <Text style={styles.headerSubtitle}>Trouvez la formation ideale et swipez pour choisir votre formateur</Text>
          </View>

          {/* View Mode Toggle */}
          <View style={styles.modeToggle}>
            <Pressable
              style={[styles.modeTab, viewMode === 'all' && styles.modeTabActive]}
              onPress={() => { setViewMode('all'); setSelectedCategory('all'); }}
            >
              <Ionicons name="grid" size={16} color={viewMode === 'all' ? '#FFFFFF' : theme.textSecondary} />
              <Text style={[styles.modeTabText, viewMode === 'all' && styles.modeTabTextActive]}>Toutes les formations</Text>
            </Pressable>
            <Pressable
              style={[styles.modeTab, viewMode === 'filter' && styles.modeTabActive]}
              onPress={() => setViewMode('filter')}
            >
              <Ionicons name="filter" size={16} color={viewMode === 'filter' ? '#FFFFFF' : theme.textSecondary} />
              <Text style={[styles.modeTabText, viewMode === 'filter' && styles.modeTabTextActive]}>Filtrer</Text>
            </Pressable>
          </View>

          {/* Filter Bar (visible in filter mode) */}
          {viewMode === 'filter' ? (
            <View style={styles.filterBarContainer}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterBarScroll}
              >
                {FORMATION_CATEGORIES.map((cat) => (
                  <Pressable
                    key={cat.id}
                    style={[styles.filterChip, selectedCategory === cat.id && styles.filterChipActive]}
                    onPress={() => {
                      if (Platform.OS !== 'web') Haptics.selectionAsync();
                      setSelectedCategory(cat.id);
                    }}
                  >
                    <Ionicons
                      name={cat.icon as any}
                      size={14}
                      color={selectedCategory === cat.id ? '#FFFFFF' : theme.textSecondary}
                    />
                    <Text style={[styles.filterChipText, selectedCategory === cat.id && styles.filterChipTextActive]}>
                      {cat.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          ) : null}

          {/* Popular section (all mode) */}
          {viewMode === 'all' ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Formations populaires</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
              >
                {popularFormations.map((formation) => (
                  <Pressable
                    key={formation.id}
                    style={styles.popularCard}
                    onPress={() => {
                      if (Platform.OS !== 'web') Haptics.selectionAsync();
                      setSelectedFormation(formation);
                    }}
                  >
                    <View style={[styles.popularIconBg, { backgroundColor: formation.color + '15' }]}>
                      <Ionicons name={formation.icon as any} size={24} color={formation.color} />
                    </View>
                    <Text style={styles.popularTitle} numberOfLines={2}>{formation.title}</Text>
                    <View style={styles.popularMeta}>
                      <Text style={styles.popularDuration}>{formation.duration}</Text>
                      <Text style={[styles.popularPrice, { color: formation.color }]}>
                        {formation.price.min.toLocaleString('fr-FR')} DH
                      </Text>
                    </View>
                    <View style={styles.popularTrainers}>
                      {formation.trainers.slice(0, 3).map((t, i) => (
                        <View key={t.id} style={[styles.popularTrainerDot, { backgroundColor: t.avatarColor, marginLeft: i > 0 ? -6 : 0 }]}>
                          <Text style={styles.popularTrainerInitial}>{t.avatarInitial}</Text>
                        </View>
                      ))}
                      <Text style={styles.popularTrainerCount}>{formation.trainers.length} formateurs</Text>
                    </View>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          ) : null}

          {/* All formations list */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {viewMode === 'all' ? 'Toutes les formations' : `${FORMATION_CATEGORIES.find(c => c.id === selectedCategory)?.label || 'Formations'} (${displayedFormations.length})`}
            </Text>
            {displayedFormations.map((formation) => (
              <Pressable
                key={formation.id}
                style={styles.formationCard}
                onPress={() => {
                  if (Platform.OS !== 'web') Haptics.selectionAsync();
                  setSelectedFormation(formation);
                }}
              >
                <View style={styles.formationCardHeader}>
                  <View style={[styles.formationIconBg, { backgroundColor: formation.color + '15' }]}>
                    <Ionicons name={formation.icon as any} size={22} color={formation.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.formationTitle} numberOfLines={2}>{formation.title}</Text>
                    <View style={styles.formationBadgesRow}>
                      <View style={styles.formationBadgeSmall}>
                        <Ionicons name="time-outline" size={11} color={theme.textSecondary} />
                        <Text style={styles.formationBadgeSmallText}>{formation.duration}</Text>
                      </View>
                      <View style={styles.formationBadgeSmall}>
                        <Ionicons name="school-outline" size={11} color={theme.textSecondary} />
                        <Text style={styles.formationBadgeSmallText}>{formation.level}</Text>
                      </View>
                    </View>
                  </View>
                  {formation.popular ? (
                    <View style={[styles.popularTag, { backgroundColor: formation.color }]}>
                      <Text style={styles.popularTagText}>TOP</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.formationDescription} numberOfLines={2}>{formation.description}</Text>
                <View style={styles.formationFooter}>
                  <View style={styles.formationTrainersRow}>
                    {formation.trainers.slice(0, 4).map((t, i) => (
                      <View key={t.id} style={[styles.formationTrainerAvatar, { backgroundColor: t.avatarColor, marginLeft: i > 0 ? -8 : 0, zIndex: 10 - i }]}>
                        <Text style={styles.formationTrainerInitial}>{t.avatarInitial}</Text>
                      </View>
                    ))}
                    <Text style={styles.formationTrainerLabel}>{formation.trainers.length} formateurs</Text>
                  </View>
                  <Text style={[styles.formationPrice, { color: formation.color }]}>
                    {formation.price.min.toLocaleString('fr-FR')}-{formation.price.max.toLocaleString('fr-FR')} DH
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
      {showMatch && lastMatchedTrainer ? <MatchPopup trainer={lastMatchedTrainer} onDismiss={dismissMatch} /> : null}
    </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Header gradient
  headerGradient: { alignItems: 'center', paddingTop: 20, paddingBottom: 24, backgroundColor: theme.surface, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, ...theme.shadows.card },
  headerIconBg: { width: 64, height: 64, borderRadius: 32, backgroundColor: theme.surfaceTinted, alignItems: 'center', justifyContent: 'center', marginBottom: 10, borderWidth: 2, borderColor: theme.primary + '20', ...theme.shadows.cardElevated },
  headerTitle: { fontSize: 26, fontWeight: '800', color: theme.textPrimary },
  headerSubtitle: { fontSize: 13, color: theme.textSecondary, marginTop: 4, textAlign: 'center', paddingHorizontal: 32 },

  // Mode toggle
  modeToggle: { flexDirection: 'row', backgroundColor: theme.surface, marginHorizontal: 16, marginTop: 16, marginBottom: 12, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: theme.border, ...theme.shadows.card },
  modeTab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 10, gap: 6 },
  modeTabActive: { backgroundColor: theme.primary },
  modeTabText: { fontSize: 13, fontWeight: '600', color: theme.textSecondary },
  modeTabTextActive: { color: '#FFFFFF' },

  // Filter bar
  filterBarContainer: { marginBottom: 8 },
  filterBarScroll: { paddingHorizontal: 16, gap: 8 },
  filterChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: theme.surface, borderWidth: 1.5, borderColor: theme.border, gap: 6 },
  filterChipActive: { backgroundColor: theme.primary, borderColor: theme.primary },
  filterChipText: { fontSize: 12, fontWeight: '600', color: theme.textSecondary },
  filterChipTextActive: { color: '#FFFFFF' },

  // Section
  section: { marginBottom: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: theme.textPrimary, paddingHorizontal: 16, marginBottom: 12, marginTop: 8 },

  // Popular horizontal cards
  popularCard: { width: 200, backgroundColor: theme.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: theme.border, ...theme.shadows.card },
  popularIconBg: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  popularTitle: { fontSize: 14, fontWeight: '700', color: theme.textPrimary, lineHeight: 19, marginBottom: 8 },
  popularMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  popularDuration: { fontSize: 11, color: theme.textSecondary, fontWeight: '500' },
  popularPrice: { fontSize: 13, fontWeight: '700' },
  popularTrainers: { flexDirection: 'row', alignItems: 'center' },
  popularTrainerDot: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: theme.surface },
  popularTrainerInitial: { fontSize: 10, fontWeight: '700', color: '#FFFFFF' },
  popularTrainerCount: { fontSize: 11, color: theme.textSecondary, fontWeight: '500', marginLeft: 6 },

  // Formation list card
  formationCard: { backgroundColor: theme.surface, marginHorizontal: 16, marginBottom: 12, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: theme.border, ...theme.shadows.card },
  formationCardHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 8 },
  formationIconBg: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  formationTitle: { fontSize: 15, fontWeight: '700', color: theme.textPrimary, lineHeight: 20, flex: 1 },
  formationBadgesRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  formationBadgeSmall: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  formationBadgeSmallText: { fontSize: 11, color: theme.textSecondary, fontWeight: '500' },
  popularTag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  popularTagText: { fontSize: 9, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.5 },
  formationDescription: { fontSize: 13, lineHeight: 18, color: theme.textSecondary, marginBottom: 12 },
  formationFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  formationTrainersRow: { flexDirection: 'row', alignItems: 'center' },
  formationTrainerAvatar: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: theme.surface },
  formationTrainerInitial: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  formationTrainerLabel: { fontSize: 11, color: theme.textSecondary, fontWeight: '500', marginLeft: 6 },
  formationPrice: { fontSize: 14, fontWeight: '700' },

  // Detail view
  detailHeader: { alignItems: 'center', paddingTop: 12, paddingBottom: 20, paddingHorizontal: 16 },
  detailBackBtn: { alignSelf: 'flex-start', width: 40, height: 40, borderRadius: 20, backgroundColor: theme.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.border, ...theme.shadows.card, marginBottom: 8 },
  detailIconBg: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  detailTitle: { fontSize: 22, fontWeight: '800', color: theme.textPrimary, textAlign: 'center', lineHeight: 28 },
  detailBadges: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12, justifyContent: 'center' },
  detailBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, gap: 4 },
  detailBadgeText: { fontSize: 12, fontWeight: '600' },
  detailSection: { paddingHorizontal: 16, marginTop: 20 },
  detailSectionTitle: { fontSize: 17, fontWeight: '700', color: theme.textPrimary, marginBottom: 10 },
  detailDescription: { fontSize: 15, lineHeight: 23, color: theme.textSecondary },
  objectiveItem: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  objectiveDot: { width: 8, height: 8, borderRadius: 4 },
  objectiveText: { fontSize: 14, color: theme.textPrimary, fontWeight: '500' },

  // Trainer swipe stack
  trainerStackContainer: { alignItems: 'center', marginTop: 8 },
  trainerStackLabel: { fontSize: 13, color: theme.textSecondary, fontWeight: '500', marginBottom: 10 },
  trainerStack: { width: '100%', alignItems: 'center', justifyContent: 'center' },
  trainerCard: { position: 'absolute', backgroundColor: theme.surface, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: theme.border, ...theme.shadows.cardElevated },
  trainerCardGradient: { width: '100%', height: 100, alignItems: 'center', justifyContent: 'center' },
  miniOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  miniLikeOverlay: { backgroundColor: 'rgba(46, 157, 62, 0.12)' },
  miniPassOverlay: { backgroundColor: 'rgba(239, 68, 68, 0.12)' },
  miniStampText: { fontSize: 24, fontWeight: '800', color: theme.primaryLime, letterSpacing: 2 },
  trainerCardInfo: { padding: 14 },
  trainerCardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 },
  trainerCardName: { fontSize: 17, fontWeight: '700', color: theme.textPrimary, flex: 1 },
  trainerRatingBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.gold + '20', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6, gap: 3 },
  trainerRatingText: { fontSize: 12, fontWeight: '700', color: theme.textPrimary },
  trainerCardSpecialty: { fontSize: 12, color: theme.primaryLime, fontWeight: '600', marginBottom: 6 },
  trainerCardMeta: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  trainerMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  trainerMetaText: { fontSize: 11, color: theme.textSecondary, fontWeight: '500' },
  trainerCardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  trainerPrice: { fontSize: 14, fontWeight: '700', color: theme.primaryLime },
  trainerTap: { fontSize: 11, color: theme.primaryLime, fontWeight: '600' },
  trainerStackActions: { flexDirection: 'row', gap: 20, marginTop: 12 },
  trainerActionBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: theme.surface, alignItems: 'center', justifyContent: 'center', ...theme.shadows.card, borderWidth: 1.5, borderColor: theme.border },
  trainerLikeBtn: { borderColor: theme.heartRed + '30' },
  trainerStackEmpty: { alignItems: 'center', paddingVertical: 32, gap: 10 },
  trainerStackEmptyText: { fontSize: 14, color: theme.textSecondary, fontWeight: '500' },
  resetButton: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10, borderWidth: 1.5, borderColor: theme.primaryLime, marginTop: 4 },
  resetButtonText: { fontSize: 13, fontWeight: '600', color: theme.primaryLime },
});

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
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
import { NeuCard } from '../../components/ui/NeuCard';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

type ViewMode = 'all' | 'filter';
const SWIPE_THRESHOLD = 100;

// ---- MINI SWIPE CARD for trainers within a formation ----
function TrainerSwipeCard({
  trainer, isTop, index, onSwipeLeft, onSwipeRight, onTap, cardWidth, colors, isDark, isGlass,
}: {
  trainer: Trainer; isTop: boolean; index: number; onSwipeLeft: () => void; onSwipeRight: () => void; onTap: () => void; cardWidth: number; colors: any; isDark: boolean; isGlass: boolean;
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

  const tcR = isGlass ? 26 : 16;

  return (
    <GestureDetector gesture={composed}>
      <Animated.View style={[
        {
          position: 'absolute',
          borderRadius: tcR,
          overflow: 'hidden',
          backgroundColor: isDark ? colors.surface : isGlass ? 'rgba(255,255,255,0.50)' : colors.surface,
          borderWidth: isGlass ? 1.5 : 1,
          borderColor: isDark ? colors.border : isGlass ? 'rgba(255,255,255,0.55)' : colors.border,
          ...(isGlass ? {
            borderTopColor: 'rgba(255,255,255,0.60)',
            borderLeftColor: 'rgba(255,255,255,0.50)',
          } : {}),
          ...Platform.select({
            ios: { shadowColor: isGlass ? '#6B7C8E' : '#1A3320', shadowOffset: { width: 0, height: 4 }, shadowOpacity: isGlass ? 0.10 : 0.12, shadowRadius: isGlass ? 20 : 16 },
            android: { elevation: 6 },
            default: { shadowColor: isGlass ? '#6B7C8E' : '#1A3320', shadowOffset: { width: 0, height: 4 }, shadowOpacity: isGlass ? 0.10 : 0.12, shadowRadius: isGlass ? 20 : 16 },
          }),
          width: cardWidth,
          zIndex: 100 - index,
        },
        animStyle,
      ]}>
        <LinearGradient
          colors={[trainer.avatarColor + '20', trainer.avatarColor + '06']}
          style={{ width: '100%', height: 100, alignItems: 'center', justifyContent: 'center' }}
        >
          <Avatar initial={trainer.avatarInitial} color={trainer.avatarColor} size={72} fontSize={28} name={trainer.name} photoUrl={trainer.photoUrl} localAvatar={trainer.localAvatar} />
        </LinearGradient>

        <Animated.View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', zIndex: 10, backgroundColor: 'rgba(46, 157, 62, 0.12)' }, likeStyle]}>
          <Text style={{ fontSize: 24, fontWeight: '800', color: theme.primaryLime, letterSpacing: 2 }}>MATCH</Text>
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', zIndex: 10, backgroundColor: 'rgba(239, 68, 68, 0.12)' }, passStyle]}>
          <Text style={{ fontSize: 24, fontWeight: '800', color: theme.error, letterSpacing: 2 }}>PASSER</Text>
        </Animated.View>

        <View style={{ padding: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
            <Text style={{ fontSize: 17, fontWeight: '700', color: colors.textPrimary, flex: 1 }} numberOfLines={1}>{trainer.name}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: theme.gold + '20', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6, gap: 3 }}>
              <FontAwesome name="star" size={10} color={theme.gold} />
              <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textPrimary }}>{trainer.rating}</Text>
            </View>
          </View>
          <Text style={{ fontSize: 12, color: theme.primaryLime, fontWeight: '600', marginBottom: 6 }} numberOfLines={1}>{trainer.specialty}</Text>
          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
              <Ionicons name="location-outline" size={11} color={colors.textSecondary} />
              <Text style={{ fontSize: 11, color: colors.textSecondary, fontWeight: '500' }}>{trainer.location}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
              <Ionicons name="briefcase-outline" size={11} color={colors.textSecondary} />
              <Text style={{ fontSize: 11, color: colors.textSecondary, fontWeight: '500' }}>{trainer.experience} ans</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: theme.primaryLime }}>{trainer.dailyRate.toLocaleString('fr-FR')} DH/jour</Text>
            <Text style={{ fontSize: 11, color: theme.primaryLime, fontWeight: '600' }}>Voir profil</Text>
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

// ---- TRAINER STACK within a formation detail ----
function TrainerStack({
  formationTrainers, cardWidth, onMatch, colors, isDark, isGlass,
}: {
  formationTrainers: Trainer[]; cardWidth: number; onMatch: (trainer: Trainer) => void; colors: any; isDark: boolean; isGlass: boolean;
}) {
  const router = useRouter();
  const [remaining, setRemaining] = useState<Trainer[]>(formationTrainers);

  useEffect(() => { setRemaining(formationTrainers); }, [formationTrainers]);

  const visible = useMemo(() => remaining.slice(0, 3), [remaining]);

  const handleSwipeRight = useCallback((trainer: Trainer) => {
    setRemaining(prev => prev.filter(t => t.id !== trainer.id));
    onMatch(trainer);
  }, [onMatch]);

  const handleSwipeLeft = useCallback((trainerId: string) => {
    setRemaining(prev => prev.filter(t => t.id !== trainerId));
  }, []);

  const btnR = isGlass ? 28 : 24;

  if (visible.length === 0) {
    return (
      <View style={{ alignItems: 'center', paddingVertical: 32, gap: 10 }}>
        <Ionicons name="checkmark-circle" size={40} color={theme.primary} />
        <Text style={{ fontSize: 14, color: colors.textSecondary, fontWeight: '500' }}>Tous les formateurs ont ete consultes</Text>
        <Pressable
          style={{
            flexDirection: 'row', alignItems: 'center', gap: 6,
            paddingHorizontal: 16, paddingVertical: 8, borderRadius: isGlass ? 16 : 10,
            borderWidth: 1.5, borderColor: theme.primaryLime, marginTop: 4,
          }}
          onPress={() => setRemaining(formationTrainers)}
        >
          <Ionicons name="refresh" size={16} color={theme.primaryLime} />
          <Text style={{ fontSize: 13, fontWeight: '600', color: theme.primaryLime }}>Recommencer</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={{ alignItems: 'center', marginTop: 8 }}>
      <Text style={{ fontSize: 13, color: colors.textSecondary, fontWeight: '500', marginBottom: 10 }}>
        <Ionicons name="swap-horizontal" size={14} color={colors.textSecondary} /> Swipez pour choisir ({remaining.length} formateurs)
      </Text>
      <View style={{ width: '100%', alignItems: 'center', justifyContent: 'center', height: 260 }}>
        {visible.map((trainer, idx) => (
          <TrainerSwipeCard
            key={trainer.id} trainer={trainer} isTop={idx === 0} index={idx}
            onSwipeLeft={() => handleSwipeLeft(trainer.id)} onSwipeRight={() => handleSwipeRight(trainer)}
            onTap={() => router.push(`/trainer/${trainer.id}`)} cardWidth={cardWidth}
            colors={colors} isDark={isDark} isGlass={isGlass}
          />
        )).reverse()}
      </View>
      <View style={{ flexDirection: 'row', gap: 20, marginTop: 12 }}>
        <Pressable
          style={{
            width: 48, height: 48, borderRadius: btnR,
            backgroundColor: isDark ? colors.surface : isGlass ? 'rgba(255,255,255,0.50)' : colors.surface,
            alignItems: 'center', justifyContent: 'center',
            borderWidth: 1.5, borderColor: isDark ? colors.border : isGlass ? 'rgba(255,255,255,0.55)' : colors.border,
            ...Platform.select({
              ios: { shadowColor: isGlass ? '#6B7C8E' : '#1A3320', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
              android: { elevation: 3 },
              default: {},
            }),
          }}
          onPress={() => { if (visible[0]) handleSwipeLeft(visible[0].id); }}
        >
          <Ionicons name="close" size={22} color={theme.passGray} />
        </Pressable>
        <Pressable
          style={{
            width: 48, height: 48, borderRadius: btnR,
            backgroundColor: isDark ? colors.surface : isGlass ? 'rgba(255,255,255,0.50)' : colors.surface,
            alignItems: 'center', justifyContent: 'center',
            borderWidth: 1.5, borderColor: isDark ? colors.border : isGlass ? theme.heartRed + '30' : theme.heartRed + '30',
            ...Platform.select({
              ios: { shadowColor: isGlass ? '#6B7C8E' : '#1A3320', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
              android: { elevation: 3 },
              default: {},
            }),
          }}
          onPress={() => { if (visible[0]) handleSwipeRight(visible[0]); }}
        >
          <Ionicons name="heart" size={20} color={theme.heartRed} />
        </Pressable>
      </View>
    </View>
  );
}

// ---- FORMATION DETAIL CARD ----
function FormationDetailCard({
  formation, onBack, cardWidth, onMatch, colors, isDark, isGlass,
}: {
  formation: Formation; onBack: () => void; cardWidth: number; onMatch: (trainer: Trainer) => void; colors: any; isDark: boolean; isGlass: boolean;
}) {
  const insets = useSafeAreaInsets();
  const bottomPad = isGlass ? insets.bottom + 120 : insets.bottom + 80;
  const sR = isGlass ? 30 : 16;
  const backR = isGlass ? 22 : 20;

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: bottomPad }} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <NeuCard style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 20, paddingHorizontal: 16, marginHorizontal: 16, marginTop: 8, borderRadius: sR }} elevated>
        <Pressable
          style={{
            alignSelf: 'flex-start', width: 40, height: 40, borderRadius: backR,
            backgroundColor: isDark ? colors.surface : isGlass ? 'rgba(255,255,255,0.50)' : colors.surface,
            alignItems: 'center', justifyContent: 'center',
            borderWidth: 1, borderColor: isDark ? colors.border : isGlass ? 'rgba(255,255,255,0.50)' : colors.border,
            marginBottom: 8,
          }}
          onPress={onBack}
        >
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <View style={[{ width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 14 }, { backgroundColor: formation.color + '20' }]}>
          <Ionicons name={formation.icon as any} size={36} color={formation.color} />
        </View>
        <Text style={{ fontSize: 22, fontWeight: '800', color: colors.textPrimary, textAlign: 'center', lineHeight: 28 }}>{formation.title}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12, justifyContent: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, gap: 4, backgroundColor: formation.color + '15' }}>
            <Ionicons name="time" size={12} color={formation.color} />
            <Text style={{ fontSize: 12, fontWeight: '600', color: formation.color }}>{formation.duration}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, gap: 4, backgroundColor: formation.color + '15' }}>
            <Ionicons name="school" size={12} color={formation.color} />
            <Text style={{ fontSize: 12, fontWeight: '600', color: formation.color }}>{formation.level}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, gap: 4, backgroundColor: isDark ? '#2A1A00' : '#FFFBEB' }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: theme.gold }}>
              {formation.price.min.toLocaleString('fr-FR')}-{formation.price.max.toLocaleString('fr-FR')} DH
            </Text>
          </View>
        </View>
      </NeuCard>

      {/* Description */}
      <View style={{ paddingHorizontal: 16, marginTop: 20 }}>
        <Text style={{ fontSize: 17, fontWeight: '700', color: colors.textPrimary, marginBottom: 10 }}>Description</Text>
        <Text style={{ fontSize: 15, lineHeight: 23, color: colors.textSecondary }}>{formation.description}</Text>
      </View>

      {/* Objectives */}
      <NeuCard style={{ marginHorizontal: 16, marginTop: 16, borderRadius: isGlass ? 26 : 20, padding: 18 }}>
        <Text style={{ fontSize: 17, fontWeight: '700', color: colors.textPrimary, marginBottom: 10 }}>Objectifs</Text>
        {formation.objectives.map((obj, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: formation.color }} />
            <Text style={{ fontSize: 14, color: colors.textPrimary, fontWeight: '500' }}>{obj}</Text>
          </View>
        ))}
      </NeuCard>

      {/* Trainer Swipe Stack */}
      <View style={{ paddingHorizontal: 16, marginTop: 20 }}>
        <Text style={{ fontSize: 17, fontWeight: '700', color: colors.textPrimary, marginBottom: 10 }}>Formateurs disponibles</Text>
        <TrainerStack
          formationTrainers={formation.trainers} cardWidth={cardWidth} onMatch={onMatch}
          colors={colors} isDark={isDark} isGlass={isGlass}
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
  const { colors, isDark, isGlass, isDarkGlass } = useTheme();
  const { t } = useLanguage();
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedFormation, setSelectedFormation] = useState<Formation | null>(null);

  const displayedFormations = useMemo(() => getFormationsByCategory(selectedCategory), [selectedCategory]);
  const popularFormations = useMemo(() => getPopularFormations(), []);

  const cardWidth = responsive.value(
    Math.max(1, responsive.width - 64),
    Math.min(340, responsive.width - 80),
    Math.min(360, responsive.width * 0.3)
  );

  const handleMatch = useCallback((trainer: Trainer) => { swipeRight(trainer); }, [swipeRight]);

  const bottomPad = isGlass ? insets.bottom + 120 : insets.bottom + 16;
  const cardR = isGlass ? 30 : 16;
  const chipR = isGlass ? 22 : 20;
  const headerR = isGlass ? 32 : 28;

  // If a formation is selected, show detail view
  if (selectedFormation) {
    return (
      <GradientBackground>
        <SafeAreaView edges={['top']} style={st.container}>
          <WeecoLabBanner />
          <FormationDetailCard
            formation={selectedFormation} onBack={() => setSelectedFormation(null)} cardWidth={cardWidth} onMatch={handleMatch}
            colors={colors} isDark={isDark} isGlass={isGlass}
          />
          {showMatch && lastMatchedTrainer ? <MatchPopup trainer={lastMatchedTrainer} onDismiss={dismissMatch} /> : null}
        </SafeAreaView>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <SafeAreaView edges={['top']} style={st.container}>
        <WeecoLabBanner />
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: bottomPad }}
          showsVerticalScrollIndicator={false}
        >
          <View style={responsive.isDesktop ? { maxWidth: 960, width: '100%', alignSelf: 'center' } : undefined}>

            {/* Header */}
            <NeuCard style={{ alignItems: 'center', paddingTop: 20, paddingBottom: 24, marginHorizontal: 16, marginTop: 8, borderRadius: headerR }} elevated>
              <View style={{
                width: 64, height: 64, borderRadius: 32,
                backgroundColor: isDarkGlass ? 'rgba(76,175,80,0.10)' : isDark ? colors.surfaceTinted : isGlass ? 'rgba(76,175,80,0.08)' : colors.surfaceTinted,
                alignItems: 'center', justifyContent: 'center', marginBottom: 10,
                borderWidth: 2, borderColor: theme.primary + '20',
              }}>
                <Ionicons name="school" size={32} color={theme.primary} />
              </View>
              <Text style={{ fontSize: 26, fontWeight: '800', color: colors.textPrimary }}>Formations</Text>
              <Text style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4, textAlign: 'center', paddingHorizontal: 32 }}>
                Trouvez la formation ideale et swipez pour choisir votre formateur
              </Text>
            </NeuCard>

            {/* View Mode Toggle */}
            <NeuCard style={{
              flexDirection: 'row', marginHorizontal: 16, marginTop: 16, marginBottom: 12,
              borderRadius: isGlass ? 20 : 14, padding: 4,
            }}>
              <Pressable
                style={[st.modeTab, { borderRadius: isGlass ? 16 : 10 }, viewMode === 'all' && st.modeTabActive]}
                onPress={() => { setViewMode('all'); setSelectedCategory('all'); }}
              >
                <Ionicons name="grid" size={16} color={viewMode === 'all' ? '#FFFFFF' : colors.textSecondary} />
                <Text style={[st.modeTabText, { color: colors.textSecondary }, viewMode === 'all' && st.modeTabTextActive]}>Toutes les formations</Text>
              </Pressable>
              <Pressable
                style={[st.modeTab, { borderRadius: isGlass ? 16 : 10 }, viewMode === 'filter' && st.modeTabActive]}
                onPress={() => setViewMode('filter')}
              >
                <Ionicons name="filter" size={16} color={viewMode === 'filter' ? '#FFFFFF' : colors.textSecondary} />
                <Text style={[st.modeTabText, { color: colors.textSecondary }, viewMode === 'filter' && st.modeTabTextActive]}>Filtrer</Text>
              </Pressable>
            </NeuCard>

            {/* Filter Bar */}
            {viewMode === 'filter' ? (
              <View style={{ marginBottom: 8 }}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
                  {FORMATION_CATEGORIES.map((cat) => (
                    <Pressable
                      key={cat.id}
                      style={[
                        {
                          flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8,
                          borderRadius: chipR, gap: 6,
                          backgroundColor: isDark ? colors.surface : isGlass ? 'rgba(255,255,255,0.45)' : colors.surface,
                          borderWidth: 1.5, borderColor: isDark ? colors.border : isGlass ? 'rgba(255,255,255,0.55)' : colors.border,
                        },
                        selectedCategory === cat.id && { backgroundColor: theme.primary, borderColor: theme.primary },
                      ]}
                      onPress={() => {
                        if (Platform.OS !== 'web') Haptics.selectionAsync();
                        setSelectedCategory(cat.id);
                      }}
                    >
                      <Ionicons name={cat.icon as any} size={14} color={selectedCategory === cat.id ? '#FFFFFF' : colors.textSecondary} />
                      <Text style={{ fontSize: 12, fontWeight: '600', color: selectedCategory === cat.id ? '#FFFFFF' : colors.textSecondary }}>{cat.label}</Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            ) : null}

            {/* Popular section (all mode) */}
            {viewMode === 'all' ? (
              <View style={{ marginBottom: 8 }}>
                <Text style={{ fontSize: 18, fontWeight: '700', color: colors.textPrimary, paddingHorizontal: 16, marginBottom: 12, marginTop: 8 }}>Formations populaires</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}>
                  {popularFormations.map((formation) => (
                    <Pressable key={formation.id} onPress={() => {
                      if (Platform.OS !== 'web') Haptics.selectionAsync();
                      setSelectedFormation(formation);
                    }}>
                      <NeuCard style={{ width: 200, borderRadius: cardR, padding: 16 }}>
                        <View style={[{ width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 10 }, { backgroundColor: formation.color + '15' }]}>
                          <Ionicons name={formation.icon as any} size={24} color={formation.color} />
                        </View>
                        <Text style={{ fontSize: 14, fontWeight: '700', color: colors.textPrimary, lineHeight: 19, marginBottom: 8 }} numberOfLines={2}>{formation.title}</Text>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                          <Text style={{ fontSize: 11, color: colors.textSecondary, fontWeight: '500' }}>{formation.duration}</Text>
                          <Text style={{ fontSize: 13, fontWeight: '700', color: formation.color }}>{formation.price.min.toLocaleString('fr-FR')} DH</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          {formation.trainers.slice(0, 3).map((tr, i) => (
                            <View key={tr.id} style={{
                              width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
                              backgroundColor: tr.avatarColor, marginLeft: i > 0 ? -6 : 0,
                              borderWidth: 2, borderColor: isDark ? colors.surface : isGlass ? 'rgba(255,255,255,0.50)' : '#FFFFFF',
                            }}>
                              <Text style={{ fontSize: 10, fontWeight: '700', color: '#FFFFFF' }}>{tr.avatarInitial}</Text>
                            </View>
                          ))}
                          <Text style={{ fontSize: 11, color: colors.textSecondary, fontWeight: '500', marginLeft: 6 }}>{formation.trainers.length} formateurs</Text>
                        </View>
                      </NeuCard>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            ) : null}

            {/* All formations list */}
            <View style={{ marginBottom: 8 }}>
              <Text style={{ fontSize: 18, fontWeight: '700', color: colors.textPrimary, paddingHorizontal: 16, marginBottom: 12, marginTop: 8 }}>
                {viewMode === 'all' ? 'Toutes les formations' : `${FORMATION_CATEGORIES.find(c => c.id === selectedCategory)?.label || 'Formations'} (${displayedFormations.length})`}
              </Text>
              {displayedFormations.map((formation) => (
                <Pressable
                  key={formation.id}
                  onPress={() => {
                    if (Platform.OS !== 'web') Haptics.selectionAsync();
                    setSelectedFormation(formation);
                  }}
                  style={{ marginHorizontal: 16, marginBottom: 12 }}
                >
                  <NeuCard style={{ borderRadius: cardR, padding: 16 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 8 }}>
                      <View style={[{ width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }, { backgroundColor: formation.color + '15' }]}>
                        <Ionicons name={formation.icon as any} size={22} color={formation.color} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 15, fontWeight: '700', color: colors.textPrimary, lineHeight: 20 }} numberOfLines={2}>{formation.title}</Text>
                        <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                            <Ionicons name="time-outline" size={11} color={colors.textSecondary} />
                            <Text style={{ fontSize: 11, color: colors.textSecondary, fontWeight: '500' }}>{formation.duration}</Text>
                          </View>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                            <Ionicons name="school-outline" size={11} color={colors.textSecondary} />
                            <Text style={{ fontSize: 11, color: colors.textSecondary, fontWeight: '500' }}>{formation.level}</Text>
                          </View>
                        </View>
                      </View>
                      {formation.popular ? (
                        <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, backgroundColor: formation.color }}>
                          <Text style={{ fontSize: 9, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.5 }}>TOP</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={{ fontSize: 13, lineHeight: 18, color: colors.textSecondary, marginBottom: 12 }} numberOfLines={2}>{formation.description}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        {formation.trainers.slice(0, 4).map((tr, i) => (
                          <View key={tr.id} style={{
                            width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
                            backgroundColor: tr.avatarColor, marginLeft: i > 0 ? -8 : 0, zIndex: 10 - i,
                            borderWidth: 2, borderColor: isDark ? colors.surface : isGlass ? 'rgba(255,255,255,0.50)' : '#FFFFFF',
                          }}>
                            <Text style={{ fontSize: 11, fontWeight: '700', color: '#FFFFFF' }}>{tr.avatarInitial}</Text>
                          </View>
                        ))}
                        <Text style={{ fontSize: 11, color: colors.textSecondary, fontWeight: '500', marginLeft: 6 }}>{formation.trainers.length} formateurs</Text>
                      </View>
                      <Text style={{ fontSize: 14, fontWeight: '700', color: formation.color }}>
                        {formation.price.min.toLocaleString('fr-FR')}-{formation.price.max.toLocaleString('fr-FR')} DH
                      </Text>
                    </View>
                  </NeuCard>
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

const st = StyleSheet.create({
  container: { flex: 1 },
  modeTab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, gap: 6 },
  modeTabActive: { backgroundColor: theme.primary },
  modeTabText: { fontSize: 13, fontWeight: '600' },
  modeTabTextActive: { color: '#FFFFFF' },
});

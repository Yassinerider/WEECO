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
import { theme, Radius } from '../../constants/theme';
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

function TrainerSwipeCard({
  trainer, isTop, index, onSwipeLeft, onSwipeRight, onTap, cardWidth, colors, isDark,
}: {
  trainer: Trainer; isTop: boolean; index: number; onSwipeLeft: () => void; onSwipeRight: () => void; onTap: () => void; cardWidth: number; colors: any; isDark: boolean;
}) {
  const translateX = useSharedValue(0);
  const cardScale = useSharedValue(isTop ? 1 : 0.94 - index * 0.03);
  const cardTranslateY = useSharedValue(isTop ? 0 : index * 6);

  const [screenWidth, setScreenWidth] = useState(375);
  useEffect(() => {
    const update = () => setScreenWidth(Dimensions.get('window').width);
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
        translateX.value = withTiming(screenWidth * 1.5, { duration: 300 }, () => { runOnJS(handleSwipeComplete)('right'); });
      } else if (event.translationX < -SWIPE_THRESHOLD) {
        translateX.value = withTiming(-screenWidth * 1.5, { duration: 300 }, () => { runOnJS(handleSwipeComplete)('left'); });
      } else {
        translateX.value = withSpring(0, { damping: 15, stiffness: 150 });
      }
    });

  const composed = Gesture.Race(panGesture, tapGesture);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: isTop ? 0 : cardTranslateY.value },
      { rotate: `${interpolate(translateX.value, [-screenWidth, 0, screenWidth], [-12, 0, 12], Extrapolation.CLAMP)}deg` },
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
      <Animated.View style={[{
        position: 'absolute',
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: isDark ? colors.surface : '#F0F2F4',
        borderWidth: 1,
        borderColor: isDark ? colors.border : 'rgba(200,204,209,0.4)',
        width: cardWidth,
        zIndex: 100 - index,
        ...Platform.select({
          ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12 },
          android: { elevation: 5 },
          default: {},
        }),
      }, animStyle]}>
        <LinearGradient colors={[trainer.avatarColor + '20', trainer.avatarColor + '06']} style={{ width: '100%', height: 90, alignItems: 'center', justifyContent: 'center' }}>
          <Avatar initial={trainer.avatarInitial} color={trainer.avatarColor} size={64} fontSize={24} name={trainer.name} photoUrl={trainer.photoUrl} localAvatar={trainer.localAvatar} />
        </LinearGradient>

        <Animated.View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', zIndex: 10, backgroundColor: 'rgba(46,157,62,0.12)' }, likeStyle]}>
          <Text style={{ fontSize: 22, fontWeight: '800', color: theme.primaryLime, letterSpacing: 2 }}>MATCH</Text>
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', zIndex: 10, backgroundColor: 'rgba(239,68,68,0.12)' }, passStyle]}>
          <Text style={{ fontSize: 22, fontWeight: '800', color: theme.error, letterSpacing: 2 }}>PASSER</Text>
        </Animated.View>

        <View style={{ padding: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: colors.textPrimary, flex: 1 }} numberOfLines={1}>{trainer.name}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: theme.gold + '20', paddingHorizontal: 5, paddingVertical: 2, borderRadius: 5, gap: 2 }}>
              <FontAwesome name="star" size={9} color={theme.gold} />
              <Text style={{ fontSize: 11, fontWeight: '700', color: colors.textPrimary }}>{trainer.rating}</Text>
            </View>
          </View>
          <Text style={{ fontSize: 11, color: theme.primaryLime, fontWeight: '600', marginBottom: 4 }} numberOfLines={1}>{trainer.specialty}</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
              <Ionicons name="location-outline" size={10} color={colors.textSecondary} />
              <Text style={{ fontSize: 10, color: colors.textSecondary }}>{trainer.location}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
              <Ionicons name="briefcase-outline" size={10} color={colors.textSecondary} />
              <Text style={{ fontSize: 10, color: colors.textSecondary }}>{trainer.experience} ans</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: theme.primaryLime }}>{trainer.dailyRate.toLocaleString('fr-FR')} DH/j</Text>
            <Text style={{ fontSize: 10, color: theme.primaryLime, fontWeight: '600' }}>Voir profil</Text>
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

function TrainerStack({ formationTrainers, cardWidth, onMatch, colors, isDark }: { formationTrainers: Trainer[]; cardWidth: number; onMatch: (trainer: Trainer) => void; colors: any; isDark: boolean; }) {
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

  if (visible.length === 0) {
    return (
      <View style={{ alignItems: 'center', paddingVertical: 24, gap: 8 }}>
        <Ionicons name="checkmark-circle" size={36} color={theme.primary} />
        <Text style={{ fontSize: 13, color: colors.textSecondary }}>Tous les formateurs consultes</Text>
        <Pressable style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 10, borderWidth: 1.5, borderColor: theme.primaryLime, marginTop: 4 }} onPress={() => setRemaining(formationTrainers)}>
          <Ionicons name="refresh" size={14} color={theme.primaryLime} />
          <Text style={{ fontSize: 12, fontWeight: '600', color: theme.primaryLime }}>Recommencer</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={{ alignItems: 'center', marginTop: 6 }}>
      <Text style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 8 }}>Swipez pour choisir ({remaining.length} formateurs)</Text>
      <View style={{ width: '100%', alignItems: 'center', justifyContent: 'center', height: 240 }}>
        {visible.map((trainer, idx) => (
          <TrainerSwipeCard key={trainer.id} trainer={trainer} isTop={idx === 0} index={idx} onSwipeLeft={() => handleSwipeLeft(trainer.id)} onSwipeRight={() => handleSwipeRight(trainer)} onTap={() => router.push(`/trainer/${trainer.id}`)} cardWidth={cardWidth} colors={colors} isDark={isDark} />
        )).reverse()}
      </View>
      <View style={{ flexDirection: 'row', gap: 16, marginTop: 10 }}>
        <Pressable style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: isDark ? colors.surface : '#E3E5E8', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: isDark ? colors.border : 'rgba(200,204,209,0.4)' }} onPress={() => { if (visible[0]) handleSwipeLeft(visible[0].id); }}>
          <Ionicons name="close" size={20} color={theme.passGray} />
        </Pressable>
        <Pressable style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: isDark ? colors.surface : '#E3E5E8', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.heartRed + '30' }} onPress={() => { if (visible[0]) handleSwipeRight(visible[0]); }}>
          <Ionicons name="heart" size={18} color={theme.heartRed} />
        </Pressable>
      </View>
    </View>
  );
}

function FormationDetailCard({ formation, onBack, cardWidth, onMatch, colors, isDark }: { formation: Formation; onBack: () => void; cardWidth: number; onMatch: (trainer: Trainer) => void; colors: any; isDark: boolean; }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 100 }} showsVerticalScrollIndicator={false}>
      <NeuCard style={{ marginHorizontal: 16, marginTop: 8, padding: 18, alignItems: 'center' }} elevated>
        <Pressable style={{ alignSelf: 'flex-start', width: 36, height: 36, borderRadius: 10, backgroundColor: isDark ? colors.surface : '#E3E5E8', alignItems: 'center', justifyContent: 'center', marginBottom: 8, borderWidth: 1, borderColor: isDark ? colors.border : 'rgba(200,204,209,0.4)' }} onPress={onBack}>
          <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
        </Pressable>
        <View style={{ width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 10, backgroundColor: formation.color + '18' }}>
          <Ionicons name={formation.icon as any} size={28} color={formation.color} />
        </View>
        <Text style={{ fontSize: 20, fontWeight: '800', color: colors.textPrimary, textAlign: 'center', lineHeight: 26 }}>{formation.title}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10, justifyContent: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, gap: 3, backgroundColor: formation.color + '12' }}>
            <Ionicons name="time" size={11} color={formation.color} />
            <Text style={{ fontSize: 11, fontWeight: '600', color: formation.color }}>{formation.duration}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, gap: 3, backgroundColor: formation.color + '12' }}>
            <Ionicons name="school" size={11} color={formation.color} />
            <Text style={{ fontSize: 11, fontWeight: '600', color: formation.color }}>{formation.level}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, gap: 3, backgroundColor: isDark ? '#2A1A00' : '#FFFBEB' }}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: theme.gold }}>{formation.price.min.toLocaleString('fr-FR')}-{formation.price.max.toLocaleString('fr-FR')} DH</Text>
          </View>
        </View>
      </NeuCard>

      <View style={{ paddingHorizontal: 16, marginTop: 16 }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 }}>Description</Text>
        <Text style={{ fontSize: 14, lineHeight: 21, color: colors.textSecondary }}>{formation.description}</Text>
      </View>

      <NeuCard style={{ marginHorizontal: 16, marginTop: 14, padding: 16 }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 }}>Objectifs</Text>
        {formation.objectives.map((obj, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: formation.color }} />
            <Text style={{ fontSize: 13, color: colors.textPrimary, flex: 1 }}>{obj}</Text>
          </View>
        ))}
      </NeuCard>

      <View style={{ paddingHorizontal: 16, marginTop: 16 }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 }}>Formateurs disponibles</Text>
        <TrainerStack formationTrainers={formation.trainers} cardWidth={cardWidth} onMatch={onMatch} colors={colors} isDark={isDark} />
      </View>
    </ScrollView>
  );
}

export default function FormationsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const responsive = useResponsive();
  const { swipeRight, showMatch, lastMatchedTrainer, dismissMatch } = useApp();
  const { colors, isDark } = useTheme();
  const { t } = useLanguage();
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedFormation, setSelectedFormation] = useState<Formation | null>(null);

  const displayedFormations = useMemo(() => getFormationsByCategory(selectedCategory), [selectedCategory]);
  const popularFormations = useMemo(() => getPopularFormations(), []);
  const cardWidth = responsive.value(Math.max(1, responsive.width - 80), Math.min(320, responsive.width - 96), Math.min(340, responsive.width * 0.28));
  const handleMatch = useCallback((trainer: Trainer) => { swipeRight(trainer); }, [swipeRight]);

  if (selectedFormation) {
    return (
      <GradientBackground>
        <SafeAreaView edges={['top']} style={st.container}>
          <WeecoLabBanner />
          <FormationDetailCard formation={selectedFormation} onBack={() => setSelectedFormation(null)} cardWidth={cardWidth} onMatch={handleMatch} colors={colors} isDark={isDark} />
          {showMatch && lastMatchedTrainer ? <MatchPopup trainer={lastMatchedTrainer} onDismiss={dismissMatch} /> : null}
        </SafeAreaView>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <SafeAreaView edges={['top']} style={st.container}>
        <WeecoLabBanner />
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 100 }} showsVerticalScrollIndicator={false}>

          {/* Header */}
          <NeuCard style={{ marginHorizontal: 16, marginTop: 8, padding: 18, alignItems: 'center' }} elevated>
            <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: isDark ? colors.surfaceTinted : 'rgba(134,197,64,0.08)', alignItems: 'center', justifyContent: 'center', marginBottom: 8, borderWidth: 1.5, borderColor: theme.primary + '20' }}>
              <Ionicons name="school" size={26} color={theme.primary} />
            </View>
            <Text style={{ fontSize: 22, fontWeight: '800', color: colors.textPrimary }}>Formations</Text>
            <Text style={{ fontSize: 12, color: colors.textSecondary, marginTop: 3, textAlign: 'center', paddingHorizontal: 16 }}>Trouvez la formation ideale et swipez pour choisir votre formateur</Text>
          </NeuCard>

          {/* View Mode Toggle */}
          <NeuCard style={{ flexDirection: 'row', marginHorizontal: 16, marginTop: 12, marginBottom: 10, borderRadius: 12, padding: 3 }}>
            <Pressable style={[st.modeTab, viewMode === 'all' && st.modeTabActive]} onPress={() => { setViewMode('all'); setSelectedCategory('all'); }}>
              <Ionicons name="grid" size={14} color={viewMode === 'all' ? '#FFF' : colors.textSecondary} />
              <Text style={[st.modeTabText, { color: colors.textSecondary }, viewMode === 'all' && st.modeTabTextActive]}>Toutes les formations</Text>
            </Pressable>
            <Pressable style={[st.modeTab, viewMode === 'filter' && st.modeTabActive]} onPress={() => setViewMode('filter')}>
              <Ionicons name="filter" size={14} color={viewMode === 'filter' ? '#FFF' : colors.textSecondary} />
              <Text style={[st.modeTabText, { color: colors.textSecondary }, viewMode === 'filter' && st.modeTabTextActive]}>Filtrer</Text>
            </Pressable>
          </NeuCard>

          {/* Filter Bar */}
          {viewMode === 'filter' ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 6, marginBottom: 8 }}>
              {FORMATION_CATEGORIES.map((cat) => (
                <Pressable key={cat.id} style={[{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, gap: 5, backgroundColor: isDark ? colors.surface : '#E3E5E8', borderWidth: 1, borderColor: isDark ? colors.border : 'rgba(200,204,209,0.4)' }, selectedCategory === cat.id && { backgroundColor: theme.primary, borderColor: theme.primary }]} onPress={() => { if (Platform.OS !== 'web') Haptics.selectionAsync(); setSelectedCategory(cat.id); }}>
                  <Ionicons name={cat.icon as any} size={12} color={selectedCategory === cat.id ? '#FFF' : colors.textSecondary} />
                  <Text style={{ fontSize: 11, fontWeight: '600', color: selectedCategory === cat.id ? '#FFF' : colors.textSecondary }}>{cat.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
          ) : null}

          {/* Popular Formations (horizontal) */}
          {viewMode === 'all' ? (
            <View style={{ marginBottom: 6 }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: colors.textPrimary, paddingHorizontal: 16, marginBottom: 10, marginTop: 4 }}>Formations populaires</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
                {popularFormations.map((formation) => (
                  <Pressable key={formation.id} onPress={() => { if (Platform.OS !== 'web') Haptics.selectionAsync(); setSelectedFormation(formation); }}>
                    <NeuCard style={{ width: 170, padding: 14 }}>
                      <View style={{ width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 8, backgroundColor: formation.color + '15' }}>
                        <Ionicons name={formation.icon as any} size={20} color={formation.color} />
                      </View>
                      <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary, lineHeight: 17, marginBottom: 6 }} numberOfLines={2}>{formation.title}</Text>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <Text style={{ fontSize: 10, color: colors.textSecondary }}>{formation.duration}</Text>
                        <Text style={{ fontSize: 12, fontWeight: '700', color: formation.color }}>{formation.price.min.toLocaleString('fr-FR')} DH</Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        {formation.trainers.slice(0, 3).map((tr, i) => (
                          <View key={tr.id} style={{ width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: tr.avatarColor, marginLeft: i > 0 ? -5 : 0, borderWidth: 2, borderColor: isDark ? colors.surface : '#FFF' }}>
                            <Text style={{ fontSize: 9, fontWeight: '700', color: '#FFF' }}>{tr.avatarInitial}</Text>
                          </View>
                        ))}
                        <Text style={{ fontSize: 10, color: colors.textSecondary, marginLeft: 5 }}>{formation.trainers.length} formateurs</Text>
                      </View>
                    </NeuCard>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          ) : null}

          {/* All Formations List */}
          <View style={{ paddingHorizontal: 16, marginTop: 6 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 10 }}>
              {viewMode === 'all' ? 'Toutes les formations' : `${FORMATION_CATEGORIES.find(c => c.id === selectedCategory)?.label || 'Formations'} (${displayedFormations.length})`}
            </Text>
            {displayedFormations.map((formation) => (
              <Pressable key={formation.id} onPress={() => { if (Platform.OS !== 'web') Haptics.selectionAsync(); setSelectedFormation(formation); }} style={{ marginBottom: 10 }}>
                <NeuCard style={{ padding: 14 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 6 }}>
                    <View style={{ width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: formation.color + '15' }}>
                      <Ionicons name={formation.icon as any} size={18} color={formation.color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 14, fontWeight: '700', color: colors.textPrimary, lineHeight: 18 }} numberOfLines={2}>{formation.title}</Text>
                      <View style={{ flexDirection: 'row', gap: 8, marginTop: 3 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                          <Ionicons name="time-outline" size={10} color={colors.textSecondary} />
                          <Text style={{ fontSize: 10, color: colors.textSecondary }}>{formation.duration}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                          <Ionicons name="school-outline" size={10} color={colors.textSecondary} />
                          <Text style={{ fontSize: 10, color: colors.textSecondary }}>{formation.level}</Text>
                        </View>
                      </View>
                    </View>
                    {formation.popular ? (
                      <View style={{ paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5, backgroundColor: formation.color }}>
                        <Text style={{ fontSize: 8, fontWeight: '800', color: '#FFF', letterSpacing: 0.4 }}>TOP</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary, marginBottom: 10 }} numberOfLines={2}>{formation.description}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      {formation.trainers.slice(0, 4).map((tr, i) => (
                        <View key={tr.id} style={{ width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: tr.avatarColor, marginLeft: i > 0 ? -6 : 0, zIndex: 10 - i, borderWidth: 2, borderColor: isDark ? colors.surface : '#FFF' }}>
                          <Text style={{ fontSize: 10, fontWeight: '700', color: '#FFF' }}>{tr.avatarInitial}</Text>
                        </View>
                      ))}
                      <Text style={{ fontSize: 10, color: colors.textSecondary, marginLeft: 5 }}>{formation.trainers.length} formateurs</Text>
                    </View>
                    <Text style={{ fontSize: 13, fontWeight: '700', color: formation.color }}>{formation.price.min.toLocaleString('fr-FR')}-{formation.price.max.toLocaleString('fr-FR')} DH</Text>
                  </View>
                </NeuCard>
              </Pressable>
            ))}
          </View>
        </ScrollView>
        {showMatch && lastMatchedTrainer ? <MatchPopup trainer={lastMatchedTrainer} onDismiss={dismissMatch} /> : null}
      </SafeAreaView>
    </GradientBackground>
  );
}

const st = StyleSheet.create({
  container: { flex: 1 },
  modeTab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 9, gap: 5, borderRadius: 10 },
  modeTabActive: { backgroundColor: theme.primary },
  modeTabText: { fontSize: 12, fontWeight: '600' },
  modeTabTextActive: { color: '#FFFFFF' },
});

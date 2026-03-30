import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../constants/theme';
import { Trainer } from '../../services/mockData';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const CONFETTI_COLORS = [
  theme.primary,
  theme.primaryLight,
  '#FCD34D',
  '#60A5FA',
  '#F472B6',
  '#A78BFA',
  '#34D399',
  '#FB923C',
];

function ConfettiPiece({ index }: { index: number }) {
  const translateY = useSharedValue(-50);
  const translateX = useSharedValue(0);
  const rotation = useSharedValue(0);
  const opacity = useSharedValue(1);
  const scale = useSharedValue(0);

  const startX = Math.random() * SCREEN_WIDTH;
  const size = 6 + Math.random() * 8;
  const color = CONFETTI_COLORS[index % CONFETTI_COLORS.length];
  const delay = Math.random() * 600;
  const duration = 2000 + Math.random() * 1500;
  const wobble = (Math.random() - 0.5) * 150;
  const isCircle = Math.random() > 0.5;

  useEffect(() => {
    scale.value = withDelay(delay, withSpring(1, { damping: 8 }));
    translateY.value = withDelay(
      delay,
      withTiming(SCREEN_HEIGHT + 100, { duration, easing: Easing.bezier(0.25, 0.1, 0.25, 1) })
    );
    translateX.value = withDelay(
      delay,
      withSequence(
        withTiming(wobble, { duration: duration * 0.3 }),
        withTiming(-wobble * 0.6, { duration: duration * 0.3 }),
        withTiming(wobble * 0.3, { duration: duration * 0.4 })
      )
    );
    rotation.value = withDelay(
      delay,
      withTiming(360 * (Math.random() > 0.5 ? 1 : -1) * 3, { duration })
    );
    opacity.value = withDelay(delay + duration * 0.7, withTiming(0, { duration: duration * 0.3 }));
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value },
      { rotate: `${rotation.value}deg` },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          top: -20,
          left: startX,
          width: size,
          height: isCircle ? size : size * 1.5,
          backgroundColor: color,
          borderRadius: isCircle ? size / 2 : 2,
        },
        style,
      ]}
    />
  );
}

interface MatchPopupProps {
  trainer: Trainer;
  onDismiss: () => void;
}

export default function MatchPopup({ trainer, onDismiss }: MatchPopupProps) {
  const bgOpacity = useSharedValue(0);
  const contentScale = useSharedValue(0.5);

  useEffect(() => {
    bgOpacity.value = withTiming(1, { duration: 400 });
    contentScale.value = withSpring(1, { damping: 12, stiffness: 100 });
  }, []);

  const bgStyle = useAnimatedStyle(() => ({
    opacity: bgOpacity.value,
  }));

  const contentStyle = useAnimatedStyle(() => ({
    transform: [{ scale: contentScale.value }],
  }));

  // Responsive popup width
  const popupWidth = Platform.OS === 'web'
    ? Math.min(SCREEN_WIDTH * 0.85, 440)
    : SCREEN_WIDTH * 0.85;

  return (
    <Animated.View style={[styles.overlay, bgStyle]}>
      {/* Confetti */}
      {Array.from({ length: 40 }).map((_, i) => (
        <ConfettiPiece key={i} index={i} />
      ))}

      <Animated.View style={[styles.content, contentStyle, { width: popupWidth }]}>
        {/* Celebration Image */}
        <Image
          source={require('../../assets/images/match-celebration.png')}
          style={styles.celebrationImage}
          contentFit="cover"
        />

        <View style={styles.matchBadge}>
          <Ionicons name="heart" size={28} color="#FFFFFF" />
        </View>

        <Text style={styles.matchTitle}>C'est un Match !</Text>
        <Text style={styles.matchSubtitle}>
          Vous et {trainer.name} souhaitez collaborer
        </Text>

        {/* Trainer Mini Card */}
        <View style={styles.trainerMiniCard}>
          <Image
            source={{ uri: trainer.photoUrl }}
            style={styles.trainerAvatar}
            contentFit="cover"
          />
          <View style={styles.trainerMiniInfo}>
            <Text style={styles.trainerMiniName}>{trainer.name}</Text>
            <Text style={styles.trainerMiniSpecialty} numberOfLines={1}>
              {trainer.specialty}
            </Text>
          </View>
        </View>

        {/* Actions */}
        <Pressable style={styles.chatButton} onPress={onDismiss}>
          <Ionicons name="chatbubble" size={18} color="#FFFFFF" />
          <Text style={styles.chatButtonText}>Envoyer un message</Text>
        </Pressable>

        <Pressable style={styles.continueButton} onPress={onDismiss}>
          <Text style={styles.continueButtonText}>Continuer à explorer</Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  content: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    alignItems: 'center',
    overflow: 'hidden',
  },
  celebrationImage: {
    width: '100%',
    height: 160,
  },
  matchBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -28,
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  matchTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.primary,
    marginTop: 12,
    letterSpacing: -0.5,
  },
  matchSubtitle: {
    fontSize: 15,
    color: theme.textSecondary,
    marginTop: 4,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  trainerMiniCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.backgroundSecondary,
    borderRadius: 16,
    padding: 12,
    marginTop: 20,
    marginHorizontal: 24,
    gap: 12,
    width: '85%',
  },
  trainerAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  trainerMiniInfo: {
    flex: 1,
  },
  trainerMiniName: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.textPrimary,
  },
  trainerMiniSpecialty: {
    fontSize: 13,
    color: theme.textSecondary,
    marginTop: 2,
  },
  chatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.primary,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 24,
    marginTop: 24,
    gap: 8,
    width: '85%',
  },
  chatButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  continueButton: {
    paddingVertical: 14,
    marginBottom: 8,
  },
  continueButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.textSecondary,
  },
});

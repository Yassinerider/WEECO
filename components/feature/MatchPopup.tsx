import React, { useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../../constants/theme';
import { Trainer } from '../../services/mockData';
import { Avatar } from '../ui/Avatar';

interface MatchPopupProps {
  trainer: Trainer;
  onDismiss: () => void;
}

export default function MatchPopup({ trainer, onDismiss }: MatchPopupProps) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    opacity.value = withTiming(1, { duration: 300 });
    scale.value = withSequence(
      withSpring(1.1, { damping: 8, stiffness: 150 }),
      withSpring(1, { damping: 15, stiffness: 200 })
    );
  }, []);

  const handleDismiss = useCallback(() => {
    opacity.value = withTiming(0, { duration: 200 }, () => {
      runOnJS(onDismiss)();
    });
  }, [onDismiss, opacity]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.overlay, containerStyle]}>
      <Animated.View style={[styles.card, cardStyle]}>
        <LinearGradient
          colors={[theme.darkGradientStart, theme.primary, theme.primaryLime]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          <Text style={styles.matchLabel}>MATCH !</Text>

          <View style={styles.avatarRow}>
            <View style={styles.avatarCircle}>
              <Avatar initial="W" color={theme.primary} size={64} fontSize={26} />
            </View>
            <View style={styles.heartContainer}>
              <Ionicons name="heart" size={28} color={theme.heartRed} />
            </View>
            <View style={styles.avatarCircle}>
              <Avatar initial={trainer.avatarInitial} color={trainer.avatarColor} size={64} fontSize={26} name={trainer.name} photoUrl={trainer.photoUrl} localAvatar={trainer.localAvatar} />
            </View>
          </View>

          <Text style={styles.trainerName}>{trainer.name}</Text>
          <Text style={styles.trainerSpecialty}>{trainer.specialty}</Text>

          <Pressable style={styles.messageButton} onPress={handleDismiss}>
            <Ionicons name="chatbubbles" size={18} color="#0D1B0F" />
            <Text style={styles.messageButtonText}>Envoyer un message</Text>
          </Pressable>

          <Pressable style={styles.continueButton} onPress={handleDismiss}>
            <Text style={styles.continueText}>Continuer a decouvrir</Text>
          </Pressable>
        </LinearGradient>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  card: {
    width: '85%',
    maxWidth: 380,
    borderRadius: 24,
    overflow: 'hidden',
    ...theme.shadows.modal,
  },
  gradient: {
    padding: 32,
    alignItems: 'center',
  },
  matchLabel: {
    fontSize: 40,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 8,
    marginBottom: 24,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  avatarCircle: {
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.4)',
    borderRadius: 36,
    padding: 2,
  },
  heartContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trainerName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  trainerSpecialty: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 24,
    textAlign: 'center',
  },
  messageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.primaryLime,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 16,
    gap: 8,
    marginBottom: 12,
    width: '100%',
    justifyContent: 'center',
  },
  messageButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0D1B0F',
  },
  continueButton: {
    paddingVertical: 12,
  },
  continueText: {
    fontSize: 15,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
});

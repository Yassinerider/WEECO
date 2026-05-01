import React, { ReactNode } from 'react';
import { View, Platform, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useTheme } from '../../contexts/ThemeContext';
import { Radius } from '../../constants/theme';

interface NeuCardProps {
  children: ReactNode;
  style?: ViewStyle | ViewStyle[];
  elevated?: boolean;
}

/**
 * NeuCard — Adaptive card component.
 * Neumorphic: Brilliant silver gradient with highlights.
 * Glass: Semi-transparent with BlurView on iOS, fallback on others.
 */
export function NeuCard({ children, style, elevated = false }: NeuCardProps) {
  const { isDark, isGlass } = useTheme();
  const r = Radius.card;

  // ─── GLASS MODE ───
  if (isGlass) {
    const glassRadius = 35;
    const glassBg = isDark
      ? (elevated ? 'rgba(40,40,40,0.70)' : 'rgba(30,30,30,0.60)')
      : (elevated ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.42)');
    const glassBorder = isDark
      ? 'rgba(255,255,255,0.08)'
      : 'rgba(255,255,255,0.60)';

    const shadow = Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#6B7C8E',
        shadowOffset: { width: 0, height: elevated ? 12 : 6 },
        shadowOpacity: isDark ? 0.40 : 0.12,
        shadowRadius: elevated ? 20 : 12,
      },
      android: { elevation: elevated ? 8 : 4 },
      default: {
        shadowColor: isDark ? '#000' : '#6B7C8E',
        shadowOffset: { width: 0, height: elevated ? 12 : 6 },
        shadowOpacity: isDark ? 0.40 : 0.12,
        shadowRadius: elevated ? 20 : 12,
      },
    });

    // iOS: BlurView for real glass effect
    if (Platform.OS === 'ios') {
      return (
        <View style={[{ borderRadius: glassRadius, overflow: 'hidden' }, shadow, style]}>
          <BlurView
            intensity={isDark ? 40 : (elevated ? 70 : 55)}
            tint={isDark ? 'dark' : 'light'}
            style={{
              borderRadius: glassRadius,
              overflow: 'hidden',
              backgroundColor: glassBg,
              borderWidth: 1.5,
              borderColor: glassBorder,
              borderTopColor: isDark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.80)',
            }}
          >
            {children}
          </BlurView>
        </View>
      );
    }

    // Android/Web: fallback without blur
    return (
      <View style={[{
        borderRadius: glassRadius,
        overflow: 'hidden',
        backgroundColor: glassBg,
        borderWidth: 1.5,
        borderColor: glassBorder,
        borderTopColor: isDark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.80)',
      }, shadow, style]}>
        {children}
      </View>
    );
  }

  // ─── NEUMORPHIC MODE ───
  const gradientColors: [string, string, string] = isDark
    ? ['#3A3C40', '#2C2E31', '#222426']
    : elevated
      ? ['#F4F5F7', '#E8EAED', '#DDE0E4']
      : ['#ECEEF1', '#E2E4E8', '#D6D9DD'];

  const shadow = Platform.select({
    ios: {
      shadowColor: isDark ? '#000' : '#6B7580',
      shadowOffset: { width: 0, height: elevated ? 14 : 8 },
      shadowOpacity: isDark ? (elevated ? 0.55 : 0.40) : (elevated ? 0.22 : 0.15),
      shadowRadius: elevated ? 24 : 16,
    },
    android: { elevation: isDark ? (elevated ? 14 : 8) : (elevated ? 8 : 4) },
    default: {
      shadowColor: isDark ? '#000' : '#6B7580',
      shadowOffset: { width: 0, height: elevated ? 14 : 8 },
      shadowOpacity: isDark ? (elevated ? 0.55 : 0.40) : (elevated ? 0.22 : 0.15),
      shadowRadius: elevated ? 24 : 16,
    },
  });

  return (
    <View style={[{ borderRadius: r, overflow: 'hidden' }, shadow, style]}>
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{
          borderRadius: r,
          borderTopWidth: 1,
          borderTopColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.92)',
          borderLeftWidth: 0.5,
          borderLeftColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.70)',
          borderRightWidth: 0.5,
          borderRightColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(180,184,190,0.22)',
          borderBottomWidth: 0.5,
          borderBottomColor: isDark ? 'rgba(255,255,255,0.01)' : 'rgba(170,174,180,0.28)',
          overflow: 'hidden',
        }}
      >
        {children}
      </LinearGradient>
    </View>
  );
}

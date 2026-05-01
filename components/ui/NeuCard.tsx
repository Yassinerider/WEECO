import React, { ReactNode } from 'react';
import { View, Platform, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';
import { Radius } from '../../constants/theme';

interface NeuCardProps {
  children: ReactNode;
  style?: ViewStyle | ViewStyle[];
  elevated?: boolean;
}

/**
 * NeuCard — Brilliant silver gradient card.
 * Light: bright silver gradient with strong top highlight.
 * Dark: charcoal gradient with subtle highlight.
 */
export function NeuCard({ children, style, elevated = false }: NeuCardProps) {
  const { isDark } = useTheme();
  const r = Radius.card;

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

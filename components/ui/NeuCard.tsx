import React, { ReactNode } from 'react';
import { View, StyleSheet, Platform, ViewStyle } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface NeuCardProps {
  children: ReactNode;
  style?: ViewStyle | ViewStyle[];
  elevated?: boolean;
}

/**
 * Neumorphic card matching reference screenshot exactly:
 * - Light: White-ish card with soft shadow bottom-right, white highlight border top-left
 * - Dark: Dark card with subtle border
 */
export function NeuCard({ children, style, elevated = false }: NeuCardProps) {
  const { isDark, colors } = useTheme();

  const darkShadow = Platform.select({
    ios: {
      shadowColor: isDark ? '#000000' : '#9CA8B8',
      shadowOffset: { width: elevated ? 4 : 2, height: elevated ? 6 : 4 },
      shadowOpacity: isDark ? 0.5 : elevated ? 0.22 : 0.16,
      shadowRadius: elevated ? 18 : 12,
    },
    android: { elevation: isDark ? (elevated ? 12 : 7) : (elevated ? 7 : 4) },
    default: {
      shadowColor: isDark ? '#000000' : '#9CA8B8',
      shadowOffset: { width: elevated ? 4 : 2, height: elevated ? 6 : 4 },
      shadowOpacity: isDark ? 0.5 : elevated ? 0.22 : 0.16,
      shadowRadius: elevated ? 18 : 12,
    },
  });

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: isDark ? colors.surface : (elevated ? '#F2F5FA' : '#EDF1F7'),
          // Light: top-left white highlight border, bottom-right slightly darker
          borderTopColor: isDark ? colors.border : 'rgba(255,255,255,0.7)',
          borderLeftColor: isDark ? colors.border : 'rgba(255,255,255,0.6)',
          borderRightColor: isDark ? colors.border : 'rgba(195,205,218,0.25)',
          borderBottomColor: isDark ? colors.border : 'rgba(190,200,215,0.3)',
          borderTopWidth: isDark ? 1 : 1.5,
          borderLeftWidth: isDark ? 1 : 1.5,
          borderRightWidth: isDark ? 1 : 0.5,
          borderBottomWidth: isDark ? 1 : 0.5,
        },
        darkShadow,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
  },
});

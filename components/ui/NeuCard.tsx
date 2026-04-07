import React, { ReactNode } from 'react';
import { View, StyleSheet, Platform, ViewStyle } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface NeuCardProps {
  children: ReactNode;
  style?: ViewStyle | ViewStyle[];
  elevated?: boolean;
}

/**
 * True Neumorphic card with dual shadow illusion:
 * - Dark shadow on bottom-right (actual shadow)
 * - Light highlight on top-left (border trick)
 * Creates the premium "3D popped" effect from the reference design
 */
export function NeuCard({ children, style, elevated = false }: NeuCardProps) {
  const { isDark, colors } = useTheme();

  const darkShadow = Platform.select({
    ios: {
      shadowColor: isDark ? '#000000' : '#8A95A6',
      shadowOffset: { width: elevated ? 6 : 4, height: elevated ? 8 : 6 },
      shadowOpacity: isDark ? 0.6 : 0.35,
      shadowRadius: elevated ? 18 : 12,
    },
    android: { elevation: isDark ? (elevated ? 14 : 10) : (elevated ? 10 : 7) },
    default: {
      shadowColor: isDark ? '#000000' : '#8A95A6',
      shadowOffset: { width: elevated ? 6 : 4, height: elevated ? 8 : 6 },
      shadowOpacity: isDark ? 0.6 : 0.35,
      shadowRadius: elevated ? 18 : 12,
    },
  });

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          // Top-left highlight border for light mode
          borderTopColor: isDark ? colors.border : 'rgba(255,255,255,0.65)',
          borderLeftColor: isDark ? colors.border : 'rgba(255,255,255,0.55)',
          borderRightColor: isDark ? colors.border : 'rgba(180,190,204,0.25)',
          borderBottomColor: isDark ? colors.border : 'rgba(170,180,196,0.3)',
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
    borderRadius: 26,
    overflow: 'hidden',
  },
});

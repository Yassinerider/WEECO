import React, { ReactNode } from 'react';
import { View, StyleSheet, Platform, ViewStyle } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface NeuCardProps {
  children: ReactNode;
  style?: ViewStyle | ViewStyle[];
  elevated?: boolean;
}

/**
 * Neumorphic card with soft dual-shadow effect.
 * Does NOT use overflow:hidden so child layout is never clipped/distorted.
 * Shadow only applies to the container wrapper, not inner content sizing.
 */
export function NeuCard({ children, style, elevated = false }: NeuCardProps) {
  const { isDark, colors } = useTheme();

  const darkShadow = Platform.select({
    ios: {
      shadowColor: isDark ? '#000000' : '#8A95A6',
      shadowOffset: { width: elevated ? 5 : 3, height: elevated ? 7 : 5 },
      shadowOpacity: isDark ? 0.55 : 0.3,
      shadowRadius: elevated ? 16 : 10,
    },
    android: { elevation: isDark ? (elevated ? 12 : 8) : (elevated ? 8 : 5) },
    default: {
      shadowColor: isDark ? '#000000' : '#8A95A6',
      shadowOffset: { width: elevated ? 5 : 3, height: elevated ? 7 : 5 },
      shadowOpacity: isDark ? 0.55 : 0.3,
      shadowRadius: elevated ? 16 : 10,
    },
  });

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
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
    // No overflow:hidden — prevents layout distortion of child elements
  },
});

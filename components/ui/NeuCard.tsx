import React, { ReactNode } from 'react';
import { View, StyleSheet, Platform, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '../../contexts/ThemeContext';

interface NeuCardProps {
  children: ReactNode;
  style?: ViewStyle | ViewStyle[];
  elevated?: boolean;
}

/**
 * Adaptive card component:
 * - Glass mode: Frosted semi-transparent white with blur backdrop + subtle white top/left border
 * - Neumorphic mode: Solid card with dual shadow (dark bottom-right, white highlight top-left)
 * - Dark mode: Dark card with subtle border
 */
export function NeuCard({ children, style, elevated = false }: NeuCardProps) {
  const { isDark, isGlass, colors } = useTheme();

  // ─── GLASS MODE ───
  if (isGlass) {
    const glassShadow = Platform.select({
      ios: {
        shadowColor: '#7A8A9E',
        shadowOffset: { width: 0, height: elevated ? 10 : 6 },
        shadowOpacity: elevated ? 0.14 : 0.10,
        shadowRadius: elevated ? 26 : 18,
      },
      android: { elevation: elevated ? 6 : 3 },
      default: {
        shadowColor: '#7A8A9E',
        shadowOffset: { width: 0, height: elevated ? 10 : 6 },
        shadowOpacity: elevated ? 0.14 : 0.10,
        shadowRadius: elevated ? 26 : 18,
      },
    });

    const useBlur = Platform.OS === 'ios';

    if (useBlur) {
      return (
        <View
          style={[
            styles.glassOuter,
            glassShadow,
            style,
          ]}
        >
          <BlurView
            intensity={elevated ? 55 : 45}
            tint="light"
            style={[
              styles.glassBlur,
              {
                borderTopColor: 'rgba(255,255,255,0.75)',
                borderLeftColor: 'rgba(255,255,255,0.6)',
                borderRightColor: 'rgba(180,195,215,0.18)',
                borderBottomColor: 'rgba(175,190,210,0.22)',
              },
            ]}
          >
            <View style={styles.glassContent}>
              {children}
            </View>
          </BlurView>
        </View>
      );
    }

    // Android/Web fallback - semi-transparent white
    return (
      <View
        style={[
          styles.glassOuter,
          {
            backgroundColor: elevated ? 'rgba(255,255,255,0.58)' : 'rgba(255,255,255,0.48)',
            borderTopColor: 'rgba(255,255,255,0.78)',
            borderLeftColor: 'rgba(255,255,255,0.62)',
            borderRightColor: 'rgba(185,198,218,0.2)',
            borderBottomColor: 'rgba(180,195,215,0.25)',
            borderTopWidth: 1.5,
            borderLeftWidth: 1.5,
            borderRightWidth: 0.5,
            borderBottomWidth: 0.5,
          },
          glassShadow,
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  // ─── NEUMORPHIC / DARK MODE ───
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
  glassOuter: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  glassBlur: {
    borderRadius: 24,
    overflow: 'hidden',
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderRightWidth: 0.5,
    borderBottomWidth: 0.5,
  },
  glassContent: {
    // Inner padding handled by parent style
  },
});

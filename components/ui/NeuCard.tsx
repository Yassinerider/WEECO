import React, { ReactNode } from 'react';
import { View, Platform, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '../../contexts/ThemeContext';

interface NeuCardProps {
  children: ReactNode;
  style?: ViewStyle | ViewStyle[];
  elevated?: boolean;
}

/**
 * Adaptive card component:
 * - Dark Glass: Dark frosted semi-transparent with blur + subtle white borders
 * - Light Glass: Frosted semi-transparent white with strong blur + white top/left border
 * - Neumorphic: Solid card with dual shadow (dark bottom-right, white highlight top-left)
 * - Dark Neumorphic: Dark card with subtle border
 */
export function NeuCard({ children, style, elevated = false }: NeuCardProps) {
  const { isDark, isGlass, isDarkGlass, colors } = useTheme();

  // ─── DARK GLASS MODE ───
  if (isDarkGlass) {
    const darkGlassShadow = Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: elevated ? 20 : 10 },
        shadowOpacity: elevated ? 0.40 : 0.30,
        shadowRadius: elevated ? 40 : 24,
      },
      android: { elevation: elevated ? 10 : 6 },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: elevated ? 20 : 10 },
        shadowOpacity: elevated ? 0.40 : 0.30,
        shadowRadius: elevated ? 40 : 24,
      },
    });

    const glassRadius = 35;
    const useBlur = Platform.OS === 'ios';

    if (useBlur) {
      return (
        <View
          style={[
            { borderRadius: glassRadius, overflow: 'hidden' },
            darkGlassShadow,
            style,
          ]}
        >
          <BlurView
            intensity={elevated ? 50 : 35}
            tint="dark"
            style={[
              {
                borderRadius: glassRadius,
                overflow: 'hidden',
                borderTopWidth: 1,
                borderLeftWidth: 1,
                borderRightWidth: 0.5,
                borderBottomWidth: 0.5,
                borderTopColor: 'rgba(255,255,255,0.10)',
                borderLeftColor: 'rgba(255,255,255,0.07)',
                borderRightColor: 'rgba(255,255,255,0.03)',
                borderBottomColor: 'rgba(255,255,255,0.02)',
              },
            ]}
          >
            <View>{children}</View>
          </BlurView>
        </View>
      );
    }

    // Android/Web fallback
    return (
      <View
        style={[
          {
            borderRadius: glassRadius,
            overflow: 'hidden',
            backgroundColor: elevated ? 'rgba(38,38,38,0.72)' : 'rgba(30,30,30,0.65)',
            borderTopWidth: 1,
            borderLeftWidth: 1,
            borderRightWidth: 0.5,
            borderBottomWidth: 0.5,
            borderTopColor: 'rgba(255,255,255,0.10)',
            borderLeftColor: 'rgba(255,255,255,0.07)',
            borderRightColor: 'rgba(255,255,255,0.03)',
            borderBottomColor: 'rgba(255,255,255,0.02)',
          },
          darkGlassShadow,
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  // ─── LIGHT GLASS MODE ───
  if (isGlass) {
    const glassShadow = Platform.select({
      ios: {
        shadowColor: '#6B7C8E',
        shadowOffset: { width: 0, height: elevated ? 25 : 14 },
        shadowOpacity: elevated ? 0.10 : 0.07,
        shadowRadius: elevated ? 50 : 32,
      },
      android: { elevation: elevated ? 8 : 4 },
      default: {
        shadowColor: '#6B7C8E',
        shadowOffset: { width: 0, height: elevated ? 25 : 14 },
        shadowOpacity: elevated ? 0.10 : 0.07,
        shadowRadius: elevated ? 50 : 32,
      },
    });

    const glassRadius = 35;
    const useBlur = Platform.OS === 'ios';

    if (useBlur) {
      return (
        <View
          style={[
            { borderRadius: glassRadius, overflow: 'hidden' },
            glassShadow,
            style,
          ]}
        >
          <BlurView
            intensity={elevated ? 70 : 55}
            tint="light"
            style={[
              {
                borderRadius: glassRadius,
                overflow: 'hidden',
                borderTopWidth: 1.5,
                borderLeftWidth: 1.5,
                borderRightWidth: 0.5,
                borderBottomWidth: 0.5,
                borderTopColor: 'rgba(255,255,255,0.60)',
                borderLeftColor: 'rgba(255,255,255,0.50)',
                borderRightColor: 'rgba(200,210,225,0.18)',
                borderBottomColor: 'rgba(195,208,225,0.22)',
              },
            ]}
          >
            <View>{children}</View>
          </BlurView>
        </View>
      );
    }

    // Android/Web fallback
    return (
      <View
        style={[
          {
            borderRadius: glassRadius,
            overflow: 'hidden',
            backgroundColor: elevated ? 'rgba(255,255,255,0.50)' : 'rgba(255,255,255,0.40)',
            borderTopWidth: 1.5,
            borderLeftWidth: 1.5,
            borderRightWidth: 0.5,
            borderBottomWidth: 0.5,
            borderTopColor: 'rgba(255,255,255,0.60)',
            borderLeftColor: 'rgba(255,255,255,0.50)',
            borderRightColor: 'rgba(200,210,225,0.20)',
            borderBottomColor: 'rgba(195,208,225,0.25)',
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
        {
          borderRadius: 24,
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

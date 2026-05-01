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
 * NeuCard v2 — gradient-based metallic surface.
 * Uses LinearGradient matching spec §2.2.
 * Glass mode adds BlurView on iOS, semi-transparent fallback elsewhere.
 */
export function NeuCard({ children, style, elevated = false }: NeuCardProps) {
  const { isDark, isGlass, isDarkGlass, colors } = useTheme();
  const r = Radius.card; // 28

  // ── GLASS MODE (light or dark) ──
  if (isGlass) {
    const tint = isDark ? 'dark' : 'light';
    const intensity = elevated ? (isDark ? 50 : 70) : (isDark ? 35 : 55);
    const bgFallback = isDarkGlass
      ? (elevated ? 'rgba(58,60,64,0.72)' : 'rgba(44,46,49,0.65)')
      : (elevated ? 'rgba(236,237,239,0.68)' : 'rgba(228,230,233,0.58)');
    const borderTop = isDarkGlass ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.85)';
    const borderSide = isDarkGlass ? 'rgba(255,255,255,0.05)' : 'rgba(200,204,209,0.30)';
    const borderBottom = isDarkGlass ? 'rgba(255,255,255,0.02)' : 'rgba(180,184,190,0.25)';

    const shadow = Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#5F6976',
        shadowOffset: { width: 0, height: elevated ? 16 : 10 },
        shadowOpacity: isDark ? (elevated ? 0.55 : 0.40) : (elevated ? 0.25 : 0.18),
        shadowRadius: elevated ? 28 : 18,
      },
      android: { elevation: elevated ? 12 : 6 },
      default: {
        shadowColor: isDark ? '#000' : '#5F6976',
        shadowOffset: { width: 0, height: elevated ? 16 : 10 },
        shadowOpacity: isDark ? (elevated ? 0.55 : 0.40) : (elevated ? 0.25 : 0.18),
        shadowRadius: elevated ? 28 : 18,
      },
    });

    if (Platform.OS === 'ios') {
      return (
        <View style={[{ borderRadius: r, overflow: 'hidden' }, shadow, style]}>
          <BlurView
            intensity={intensity}
            tint={tint}
            style={{
              borderRadius: r,
              overflow: 'hidden',
              borderTopWidth: 1,
              borderTopColor: borderTop,
              borderLeftWidth: 0.5,
              borderLeftColor: borderSide,
              borderRightWidth: 0.5,
              borderRightColor: borderSide,
              borderBottomWidth: 0.5,
              borderBottomColor: borderBottom,
            }}
          >
            <View>{children}</View>
          </BlurView>
        </View>
      );
    }

    return (
      <View
        style={[
          {
            borderRadius: r,
            overflow: 'hidden',
            backgroundColor: bgFallback,
            borderTopWidth: 1,
            borderTopColor: borderTop,
            borderLeftWidth: 0.5,
            borderLeftColor: borderSide,
            borderRightWidth: 0.5,
            borderRightColor: borderSide,
            borderBottomWidth: 0.5,
            borderBottomColor: borderBottom,
          },
          shadow,
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  // ── NEUMORPHIC MODE — gradient card per spec §2.2 ──
  const gradientColors: [string, string, string] = isDark
    ? ['#3A3C40', '#2C2E31', '#161719']
    : ['#E4E6E9', '#D0D3D7', '#B8BCC1'];

  const shadow = Platform.select({
    ios: {
      shadowColor: isDark ? '#000' : '#5F6976',
      shadowOffset: { width: 0, height: elevated ? 16 : 12 },
      shadowOpacity: isDark ? 0.55 : 0.25,
      shadowRadius: elevated ? 28 : 22,
    },
    android: { elevation: isDark ? (elevated ? 14 : 8) : (elevated ? 8 : 5) },
    default: {
      shadowColor: isDark ? '#000' : '#5F6976',
      shadowOffset: { width: 0, height: elevated ? 16 : 12 },
      shadowOpacity: isDark ? 0.55 : 0.25,
      shadowRadius: elevated ? 28 : 22,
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
          borderTopColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.85)',
          borderLeftWidth: 0.5,
          borderLeftColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.65)',
          borderRightWidth: 0.5,
          borderRightColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(180,184,190,0.25)',
          borderBottomWidth: 0.5,
          borderBottomColor: isDark ? 'rgba(255,255,255,0.01)' : 'rgba(170,174,180,0.30)',
          overflow: 'hidden',
        }}
      >
        {children}
      </LinearGradient>
    </View>
  );
}

import React, { ReactNode } from 'react';
import { View, Platform, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';

interface NeuCardProps {
  children: ReactNode;
  style?: ViewStyle | ViewStyle[];
  elevated?: boolean;
}

/**
 * Metallic Neumorphic / Glassmorphism card component.
 *
 * Light Neu: Brushed silver gradient card with thick bevel borders (white top-left, dark bottom-right), heavy outer shadow.
 * Dark Neu: Dark charcoal card with subtle bevel and green-tinted glow.
 * Light Glass: Frosted semi-transparent with BlurView + white borders.
 * Dark Glass: Dark frosted semi-transparent with blur + subtle white borders.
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
        <View style={[{ borderRadius: glassRadius, overflow: 'hidden' }, darkGlassShadow, style]}>
          <BlurView
            intensity={elevated ? 50 : 35}
            tint="dark"
            style={[{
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
            }]}
          >
            <View>{children}</View>
          </BlurView>
        </View>
      );
    }

    return (
      <View style={[{
        borderRadius: glassRadius,
        overflow: 'hidden',
        backgroundColor: elevated ? 'rgba(38,38,38,0.72)' : 'rgba(30,30,30,0.65)',
        borderTopWidth: 1, borderLeftWidth: 1, borderRightWidth: 0.5, borderBottomWidth: 0.5,
        borderTopColor: 'rgba(255,255,255,0.10)',
        borderLeftColor: 'rgba(255,255,255,0.07)',
        borderRightColor: 'rgba(255,255,255,0.03)',
        borderBottomColor: 'rgba(255,255,255,0.02)',
      }, darkGlassShadow, style]}>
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
        <View style={[{ borderRadius: glassRadius, overflow: 'hidden' }, glassShadow, style]}>
          <BlurView
            intensity={elevated ? 70 : 55}
            tint="light"
            style={[{
              borderRadius: glassRadius,
              overflow: 'hidden',
              borderTopWidth: 1.5, borderLeftWidth: 1.5, borderRightWidth: 0.5, borderBottomWidth: 0.5,
              borderTopColor: 'rgba(255,255,255,0.60)',
              borderLeftColor: 'rgba(255,255,255,0.50)',
              borderRightColor: 'rgba(200,210,225,0.18)',
              borderBottomColor: 'rgba(195,208,225,0.22)',
            }]}
          >
            <View>{children}</View>
          </BlurView>
        </View>
      );
    }

    return (
      <View style={[{
        borderRadius: glassRadius, overflow: 'hidden',
        backgroundColor: elevated ? 'rgba(255,255,255,0.50)' : 'rgba(255,255,255,0.40)',
        borderTopWidth: 1.5, borderLeftWidth: 1.5, borderRightWidth: 0.5, borderBottomWidth: 0.5,
        borderTopColor: 'rgba(255,255,255,0.60)',
        borderLeftColor: 'rgba(255,255,255,0.50)',
        borderRightColor: 'rgba(200,210,225,0.20)',
        borderBottomColor: 'rgba(195,208,225,0.25)',
      }, glassShadow, style]}>
        {children}
      </View>
    );
  }

  // ─── METALLIC NEUMORPHIC MODE ───
  // Thick bevel borders: bright white highlight on top/left, darker on bottom/right
  // Brushed silver gradient background via LinearGradient
  const neuShadow = Platform.select({
    ios: {
      shadowColor: isDark ? '#000' : '#7A8494',
      shadowOffset: { width: elevated ? 5 : 3, height: elevated ? 8 : 5 },
      shadowOpacity: isDark ? 0.6 : elevated ? 0.30 : 0.22,
      shadowRadius: elevated ? 20 : 14,
    },
    android: { elevation: isDark ? (elevated ? 14 : 8) : (elevated ? 10 : 6) },
    default: {
      shadowColor: isDark ? '#000' : '#7A8494',
      shadowOffset: { width: elevated ? 5 : 3, height: elevated ? 8 : 5 },
      shadowOpacity: isDark ? 0.6 : elevated ? 0.30 : 0.22,
      shadowRadius: elevated ? 20 : 14,
    },
  });

  const borderRadius = 22;

  if (isDark) {
    return (
      <View style={[{
        borderRadius,
        overflow: 'hidden',
      }, neuShadow, style]}>
        <LinearGradient
          colors={elevated ? ['#2A2E2C', '#232726', '#1E2220'] : ['#252928', '#202423', '#1C201F']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            borderRadius,
            borderTopWidth: 1.5,
            borderLeftWidth: 1.5,
            borderRightWidth: 1,
            borderBottomWidth: 1,
            borderTopColor: 'rgba(255,255,255,0.08)',
            borderLeftColor: 'rgba(255,255,255,0.06)',
            borderRightColor: 'rgba(0,0,0,0.25)',
            borderBottomColor: 'rgba(0,0,0,0.30)',
          }}
        >
          {children}
        </LinearGradient>
      </View>
    );
  }

  // Light neumorphic - metallic silver gradient card
  return (
    <View style={[{
      borderRadius,
      overflow: 'hidden',
    }, neuShadow, style]}>
      <LinearGradient
        colors={elevated ? ['#F0F3F7', '#E8ECF1', '#DDE2E9'] : ['#ECEEF3', '#E4E8EE', '#D8DEE6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          borderRadius,
          borderTopWidth: 2,
          borderLeftWidth: 2,
          borderRightWidth: 1,
          borderBottomWidth: 1,
          borderTopColor: 'rgba(255,255,255,0.85)',
          borderLeftColor: 'rgba(255,255,255,0.75)',
          borderRightColor: 'rgba(160,172,188,0.35)',
          borderBottomColor: 'rgba(150,162,178,0.40)',
        }}
      >
        {children}
      </LinearGradient>
    </View>
  );
}

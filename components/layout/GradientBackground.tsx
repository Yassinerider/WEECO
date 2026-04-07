import React, { ReactNode } from 'react';
import { StyleSheet, View, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';

interface GradientBackgroundProps {
  children: ReactNode;
}

export function GradientBackground({ children }: GradientBackgroundProps) {
  const { isDark } = useTheme();

  // Light: Soft frosted bluish-white with inner glow feel
  // Dark: Deep space charcoal
  const gradientColors: [string, string, string, string] = isDark
    ? ['#0D1117', '#0F1319', '#10141C', '#0D1117']
    : ['#E2E8F0', '#DAE1EA', '#D2DAE4', '#C8D2DE'];

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={styles.gradient}
      >
        {/* Subtle inner glow overlay for frosted effect (light mode) */}
        {!isDark ? (
          <>
            <View style={styles.glowTopLeft} />
            <View style={styles.glowBottomRight} />
            {/* Sparkle dots */}
            <View style={[styles.sparkle, { top: '8%', left: '12%', width: 3, height: 3 }]} />
            <View style={[styles.sparkle, { top: '15%', right: '18%', width: 4, height: 4 }]} />
            <View style={[styles.sparkle, { top: '35%', left: '85%', width: 3, height: 3 }]} />
            <View style={[styles.sparkle, { top: '55%', left: '8%', width: 2.5, height: 2.5 }]} />
            <View style={[styles.sparkle, { top: '72%', right: '15%', width: 3.5, height: 3.5 }]} />
            <View style={[styles.sparkle, { top: '88%', left: '45%', width: 2, height: 2 }]} />
          </>
        ) : (
          <>
            {/* Dark mode subtle star dots */}
            <View style={[styles.sparkleDark, { top: '6%', left: '15%', width: 2, height: 2 }]} />
            <View style={[styles.sparkleDark, { top: '12%', right: '22%', width: 3, height: 3 }]} />
            <View style={[styles.sparkleDark, { top: '28%', left: '78%', width: 2, height: 2 }]} />
            <View style={[styles.sparkleDark, { top: '42%', left: '5%', width: 2.5, height: 2.5 }]} />
            <View style={[styles.sparkleDark, { top: '58%', right: '12%', width: 2, height: 2 }]} />
            <View style={[styles.sparkleDark, { top: '75%', left: '35%', width: 3, height: 3 }]} />
            <View style={[styles.sparkleDark, { top: '90%', right: '40%', width: 2, height: 2 }]} />
          </>
        )}
        {children}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  // Frosted glow spots
  glowTopLeft: {
    position: 'absolute',
    top: -40,
    left: -40,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.25)',
    ...Platform.select({
      ios: {
        shadowColor: '#FFFFFF',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 60,
      },
      default: {},
    }),
  },
  glowBottomRight: {
    position: 'absolute',
    bottom: -60,
    right: -60,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(255,255,255,0.15)',
    ...Platform.select({
      ios: {
        shadowColor: '#FFFFFF',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.2,
        shadowRadius: 80,
      },
      default: {},
    }),
  },
  sparkle: {
    position: 'absolute',
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  sparkleDark: {
    position: 'absolute',
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
});

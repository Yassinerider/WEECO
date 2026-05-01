import React, { ReactNode } from 'react';
import { StyleSheet, View, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';

interface GradientBackgroundProps {
  children: ReactNode;
}

export function GradientBackground({ children }: GradientBackgroundProps) {
  const { isDark, isGlass, isDarkGlass } = useTheme();

  // Metallic silver background for light neumorphic
  const gradientColors: [string, string, string, string] = isDarkGlass
    ? ['#121212', '#151515', '#181818', '#141414']
    : isDark
      ? ['#161918', '#141716', '#121514', '#101312']
      : isGlass
        ? ['#E8EEF3', '#E2E9F0', '#DAE2EB', '#D2DBE5']
        : ['#C8D0DC', '#CFD7E2', '#D6DEE8', '#CDD5E0'];

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {isDarkGlass ? (
          <>
            <View style={styles.darkGlassGreenGlow} />
            <View style={styles.darkGlassBlueGlow} />
            <View style={[styles.sparkleDark, { top: '6%', left: '15%', width: 2, height: 2, opacity: 0.20 }]} />
            <View style={[styles.sparkleDark, { top: '18%', right: '22%', width: 2.5, height: 2.5, opacity: 0.15 }]} />
            <View style={[styles.sparkleDark, { top: '35%', left: '78%', width: 2, height: 2, opacity: 0.12 }]} />
            <View style={[styles.sparkleDark, { top: '52%', left: '8%', width: 2, height: 2, opacity: 0.18 }]} />
            <View style={[styles.sparkleDark, { top: '70%', right: '15%', width: 2.5, height: 2.5, opacity: 0.14 }]} />
            <View style={[styles.sparkleDark, { top: '85%', left: '45%', width: 2, height: 2, opacity: 0.16 }]} />
          </>
        ) : isDark ? (
          <>
            {/* Dark mode: subtle green & cool glow */}
            <View style={styles.darkGreenGlow} />
            <View style={styles.darkCoolGlow} />
            <View style={[styles.sparkleDark, { top: '6%', left: '15%', width: 2, height: 2 }]} />
            <View style={[styles.sparkleDark, { top: '12%', right: '22%', width: 3, height: 3 }]} />
            <View style={[styles.sparkleDark, { top: '28%', left: '78%', width: 2, height: 2 }]} />
            <View style={[styles.sparkleDark, { top: '42%', left: '5%', width: 2.5, height: 2.5 }]} />
            <View style={[styles.sparkleDark, { top: '58%', right: '12%', width: 2, height: 2 }]} />
            <View style={[styles.sparkleDark, { top: '75%', left: '35%', width: 3, height: 3 }]} />
            <View style={[styles.sparkleDark, { top: '90%', right: '40%', width: 2, height: 2 }]} />
          </>
        ) : isGlass ? (
          <>
            <View style={[styles.glowTopLeft, styles.glowTopLeftGlass]} />
            <View style={[styles.glowBottomRight, styles.glowBottomRightGlass]} />
            <View style={[styles.glowCenter, styles.glowCenterGlass]} />
            <View style={styles.greenGlow} />
            <View style={styles.blueGlow} />
            <View style={styles.glowMidRight} />
            <View style={styles.glowBottomLeft} />
            {/* Sparkle dots */}
            <View style={[styles.sparkle, { top: '5%', left: '15%', width: 3, height: 3 }]} />
            <View style={[styles.sparkle, { top: '10%', right: '20%', width: 4, height: 4 }]} />
            <View style={[styles.sparkle, { top: '22%', right: '8%', width: 3, height: 3 }]} />
            <View style={[styles.sparkle, { top: '30%', left: '6%', width: 2.5, height: 2.5 }]} />
            <View style={[styles.sparkle, { top: '42%', left: '88%', width: 3, height: 3 }]} />
            <View style={[styles.sparkle, { top: '52%', left: '12%', width: 2.5, height: 2.5 }]} />
            <View style={[styles.sparkle, { top: '64%', right: '15%', width: 3.5, height: 3.5 }]} />
            <View style={[styles.sparkle, { top: '75%', left: '40%', width: 2, height: 2 }]} />
            <View style={[styles.sparkle, { top: '82%', right: '30%', width: 3, height: 3 }]} />
            <View style={[styles.sparkle, { top: '92%', left: '55%', width: 2.5, height: 2.5 }]} />
            <View style={[styles.sparkle, { top: '15%', left: '50%', width: 3.5, height: 3.5, opacity: 0.85 }]} />
            <View style={[styles.sparkle, { top: '38%', right: '35%', width: 2.5, height: 2.5, opacity: 0.75 }]} />
            <View style={[styles.sparkle, { top: '68%', left: '25%', width: 3, height: 3, opacity: 0.8 }]} />
          </>
        ) : (
          <>
            {/* Metallic light mode - subtle silver sheen highlights */}
            <View style={styles.metallicHighlight1} />
            <View style={styles.metallicHighlight2} />
            <View style={styles.metallicHighlight3} />
            {/* Subtle sparkle dots */}
            <View style={[styles.sparkle, { top: '5%', left: '15%', width: 2.5, height: 2.5, opacity: 0.4 }]} />
            <View style={[styles.sparkle, { top: '10%', right: '20%', width: 3, height: 3, opacity: 0.35 }]} />
            <View style={[styles.sparkle, { top: '22%', right: '8%', width: 2.5, height: 2.5, opacity: 0.3 }]} />
            <View style={[styles.sparkle, { top: '42%', left: '88%', width: 2.5, height: 2.5, opacity: 0.35 }]} />
            <View style={[styles.sparkle, { top: '64%', right: '15%', width: 3, height: 3, opacity: 0.3 }]} />
            <View style={[styles.sparkle, { top: '82%', right: '30%', width: 2.5, height: 2.5, opacity: 0.35 }]} />
          </>
        )}
        {children}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  gradient: { flex: 1 },

  // ── Dark mode subtle glows ──
  darkGreenGlow: {
    position: 'absolute',
    top: '-6%',
    left: '-10%',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(76,175,80,0.04)',
    ...Platform.select({
      ios: { shadowColor: 'rgba(76,175,80,0.3)', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.15, shadowRadius: 80 },
      default: {},
    }),
  },
  darkCoolGlow: {
    position: 'absolute',
    bottom: '10%',
    right: '-10%',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(100,120,140,0.03)',
    ...Platform.select({
      ios: { shadowColor: 'rgba(100,120,140,0.2)', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.12, shadowRadius: 100 },
      default: {},
    }),
  },

  // ── Dark glass glows ──
  darkGlassGreenGlow: {
    position: 'absolute',
    top: '-6%',
    left: '-10%',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(76,175,80,0.06)',
    ...Platform.select({
      ios: { shadowColor: 'rgba(76,175,80,0.3)', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.25, shadowRadius: 100 },
      default: {},
    }),
  },
  darkGlassBlueGlow: {
    position: 'absolute',
    bottom: '10%',
    right: '-10%',
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(59,130,246,0.04)',
    ...Platform.select({
      ios: { shadowColor: 'rgba(59,130,246,0.2)', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.2, shadowRadius: 120 },
      default: {},
    }),
  },

  // ── Metallic light mode highlights ──
  metallicHighlight1: {
    position: 'absolute',
    top: -30,
    left: '20%',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.18)',
    ...Platform.select({
      ios: { shadowColor: '#FFF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.20, shadowRadius: 60 },
      default: {},
    }),
  },
  metallicHighlight2: {
    position: 'absolute',
    bottom: '15%',
    right: -40,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(255,255,255,0.10)',
    ...Platform.select({
      ios: { shadowColor: '#FFF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.14, shadowRadius: 70 },
      default: {},
    }),
  },
  metallicHighlight3: {
    position: 'absolute',
    top: '40%',
    left: -20,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.08)',
    ...Platform.select({
      ios: { shadowColor: '#FFF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.10, shadowRadius: 50 },
      default: {},
    }),
  },

  // ── Glass light mode glows ──
  glowTopLeft: {
    position: 'absolute', top: -50, left: -50, width: 220, height: 220, borderRadius: 110,
    backgroundColor: 'rgba(255,255,255,0.22)',
    ...Platform.select({ ios: { shadowColor: '#FFFFFF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.25, shadowRadius: 70 }, default: {} }),
  },
  glowTopLeftGlass: {
    width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(255,255,255,0.28)',
    ...Platform.select({ ios: { shadowOpacity: 0.32, shadowRadius: 85 }, default: {} }),
  },
  glowBottomRight: {
    position: 'absolute', bottom: -70, right: -70, width: 260, height: 260, borderRadius: 130,
    backgroundColor: 'rgba(255,255,255,0.14)',
    ...Platform.select({ ios: { shadowColor: '#FFFFFF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.18, shadowRadius: 90 }, default: {} }),
  },
  glowBottomRightGlass: {
    width: 300, height: 300, borderRadius: 150, backgroundColor: 'rgba(255,255,255,0.20)',
    ...Platform.select({ ios: { shadowOpacity: 0.25, shadowRadius: 100 }, default: {} }),
  },
  glowCenter: {
    position: 'absolute', top: '35%', left: '25%', width: 180, height: 180, borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.08)',
    ...Platform.select({ ios: { shadowColor: '#FFFFFF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.12, shadowRadius: 50 }, default: {} }),
  },
  glowCenterGlass: {
    width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(255,255,255,0.12)',
    ...Platform.select({ ios: { shadowOpacity: 0.18, shadowRadius: 65 }, default: {} }),
  },
  greenGlow: {
    position: 'absolute', top: '-8%', left: '-12%', width: 320, height: 320, borderRadius: 160,
    backgroundColor: 'rgba(134,239,172,0.18)',
    ...Platform.select({ ios: { shadowColor: 'rgba(134,239,172,0.5)', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 120 }, default: {} }),
  },
  blueGlow: {
    position: 'absolute', bottom: '8%', right: '-12%', width: 380, height: 380, borderRadius: 190,
    backgroundColor: 'rgba(147,197,253,0.12)',
    ...Platform.select({ ios: { shadowColor: 'rgba(147,197,253,0.4)', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.35, shadowRadius: 150 }, default: {} }),
  },
  glowMidRight: {
    position: 'absolute', top: '55%', right: -40, width: 180, height: 180, borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.14)',
    ...Platform.select({ ios: { shadowColor: '#FFFFFF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.18, shadowRadius: 55 }, default: {} }),
  },
  glowBottomLeft: {
    position: 'absolute', bottom: '18%', left: -30, width: 140, height: 140, borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.10)',
    ...Platform.select({ ios: { shadowColor: '#FFFFFF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.12, shadowRadius: 45 }, default: {} }),
  },

  sparkle: { position: 'absolute', borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.65)' },
  sparkleDark: { position: 'absolute', borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.12)' },
});

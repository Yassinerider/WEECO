import React, { ReactNode } from 'react';
import { StyleSheet, View, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';

interface GradientBackgroundProps {
  children: ReactNode;
}

export function GradientBackground({ children }: GradientBackgroundProps) {
  const { isDark, isGlass, isDarkGlass } = useTheme();

  const gradientColors: [string, string, string, string] = isDarkGlass
    ? ['#121212', '#151515', '#181818', '#141414']
    : isDark
      ? ['#0D1117', '#0F1319', '#10141C', '#0D1117']
      : isGlass
        ? ['#E8EEF3', '#E2E9F0', '#DAE2EB', '#D2DBE5']
        : ['#E8EDF4', '#E0E6EE', '#D8DFE8', '#D0D8E2'];

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={styles.gradient}
      >
        {isDarkGlass ? (
          <>
            {/* Subtle green glow for dark glass */}
            <View style={styles.darkGlassGreenGlow} />
            {/* Subtle blue glow for dark glass */}
            <View style={styles.darkGlassBlueGlow} />
            {/* Very dim sparkles */}
            <View style={[styles.sparkleDark, { top: '6%', left: '15%', width: 2, height: 2, opacity: 0.20 }]} />
            <View style={[styles.sparkleDark, { top: '18%', right: '22%', width: 2.5, height: 2.5, opacity: 0.15 }]} />
            <View style={[styles.sparkleDark, { top: '35%', left: '78%', width: 2, height: 2, opacity: 0.12 }]} />
            <View style={[styles.sparkleDark, { top: '52%', left: '8%', width: 2, height: 2, opacity: 0.18 }]} />
            <View style={[styles.sparkleDark, { top: '70%', right: '15%', width: 2.5, height: 2.5, opacity: 0.14 }]} />
            <View style={[styles.sparkleDark, { top: '85%', left: '45%', width: 2, height: 2, opacity: 0.16 }]} />
          </>
        ) : !isDark ? (
          <>
            {/* Main frosted glow spots */}
            <View style={[styles.glowTopLeft, isGlass && styles.glowTopLeftGlass]} />
            <View style={[styles.glowBottomRight, isGlass && styles.glowBottomRightGlass]} />
            <View style={[styles.glowCenter, isGlass && styles.glowCenterGlass]} />

            {isGlass ? (
              <>
                {/* Green-tinted large glow - top left (from reference) */}
                <View style={styles.greenGlow} />
                {/* Blue-tinted large glow - bottom right (from reference) */}
                <View style={styles.blueGlow} />
                {/* Extra subtle mid glows */}
                <View style={styles.glowMidRight} />
                <View style={styles.glowBottomLeft} />
              </>
            ) : null}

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
            {isGlass ? (
              <>
                <View style={[styles.sparkle, { top: '15%', left: '50%', width: 3.5, height: 3.5, opacity: 0.85 }]} />
                <View style={[styles.sparkle, { top: '38%', right: '35%', width: 2.5, height: 2.5, opacity: 0.75 }]} />
                <View style={[styles.sparkle, { top: '68%', left: '25%', width: 3, height: 3, opacity: 0.8 }]} />
                <View style={[styles.sparkle, { top: '88%', right: '18%', width: 2, height: 2, opacity: 0.65 }]} />
                <View style={[styles.sparkle, { top: '48%', left: '70%', width: 3, height: 3, opacity: 0.7 }]} />
              </>
            ) : null}
          </>
        ) : (
          <>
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
  root: { flex: 1 },
  gradient: { flex: 1 },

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

  // ── White glows (light modes) ──
  glowTopLeft: {
    position: 'absolute',
    top: -50,
    left: -50,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255,255,255,0.22)',
    ...Platform.select({
      ios: { shadowColor: '#FFFFFF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.25, shadowRadius: 70 },
      default: {},
    }),
  },
  glowTopLeftGlass: {
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(255,255,255,0.28)',
    ...Platform.select({
      ios: { shadowOpacity: 0.32, shadowRadius: 85 },
      default: {},
    }),
  },
  glowBottomRight: {
    position: 'absolute',
    bottom: -70,
    right: -70,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(255,255,255,0.14)',
    ...Platform.select({
      ios: { shadowColor: '#FFFFFF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.18, shadowRadius: 90 },
      default: {},
    }),
  },
  glowBottomRightGlass: {
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(255,255,255,0.20)',
    ...Platform.select({
      ios: { shadowOpacity: 0.25, shadowRadius: 100 },
      default: {},
    }),
  },
  glowCenter: {
    position: 'absolute',
    top: '35%',
    left: '25%',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.08)',
    ...Platform.select({
      ios: { shadowColor: '#FFFFFF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.12, shadowRadius: 50 },
      default: {},
    }),
  },
  glowCenterGlass: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255,255,255,0.12)',
    ...Platform.select({
      ios: { shadowOpacity: 0.18, shadowRadius: 65 },
      default: {},
    }),
  },

  // ── Colored glows (light glass mode only) ──
  greenGlow: {
    position: 'absolute',
    top: '-8%',
    left: '-12%',
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(134,239,172,0.18)',
    ...Platform.select({
      ios: { shadowColor: 'rgba(134,239,172,0.5)', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 120 },
      default: {},
    }),
  },
  blueGlow: {
    position: 'absolute',
    bottom: '8%',
    right: '-12%',
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: 'rgba(147,197,253,0.12)',
    ...Platform.select({
      ios: { shadowColor: 'rgba(147,197,253,0.4)', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.35, shadowRadius: 150 },
      default: {},
    }),
  },
  glowMidRight: {
    position: 'absolute',
    top: '55%',
    right: -40,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.14)',
    ...Platform.select({
      ios: { shadowColor: '#FFFFFF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.18, shadowRadius: 55 },
      default: {},
    }),
  },
  glowBottomLeft: {
    position: 'absolute',
    bottom: '18%',
    left: -30,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.10)',
    ...Platform.select({
      ios: { shadowColor: '#FFFFFF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.12, shadowRadius: 45 },
      default: {},
    }),
  },

  // ── Sparkles ──
  sparkle: {
    position: 'absolute',
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.65)',
  },
  sparkleDark: {
    position: 'absolute',
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
});

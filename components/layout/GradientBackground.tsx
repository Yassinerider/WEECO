import React, { ReactNode } from 'react';
import { StyleSheet, View, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';

interface GradientBackgroundProps {
  children: ReactNode;
}

export function GradientBackground({ children }: GradientBackgroundProps) {
  const { isDark, isGlass } = useTheme();

  const gradientColors: [string, string, string, string] = isDark
    ? ['#0D1117', '#0F1319', '#10141C', '#0D1117']
    : isGlass
      ? ['#E4EAF2', '#DCE3EC', '#D4DCE6', '#CDD6E0']
      : ['#E8EDF4', '#E0E6EE', '#D8DFE8', '#D0D8E2'];

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={styles.gradient}
      >
        {!isDark ? (
          <>
            {/* Main frosted glow spots */}
            <View style={[styles.glowTopLeft, isGlass && styles.glowTopLeftGlass]} />
            <View style={[styles.glowBottomRight, isGlass && styles.glowBottomRightGlass]} />
            <View style={[styles.glowCenter, isGlass && styles.glowCenterGlass]} />
            {isGlass ? (
              <>
                {/* Extra large blur spots for glass mode */}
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
                <View style={[styles.sparkle, { top: '15%', left: '50%', width: 3.5, height: 3.5, opacity: 0.8 }]} />
                <View style={[styles.sparkle, { top: '38%', right: '35%', width: 2.5, height: 2.5, opacity: 0.7 }]} />
                <View style={[styles.sparkle, { top: '68%', left: '25%', width: 3, height: 3, opacity: 0.75 }]} />
                <View style={[styles.sparkle, { top: '88%', right: '18%', width: 2, height: 2, opacity: 0.6 }]} />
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
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(255,255,255,0.30)',
    ...Platform.select({
      ios: { shadowOpacity: 0.35, shadowRadius: 90 },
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
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(255,255,255,0.22)',
    ...Platform.select({
      ios: { shadowOpacity: 0.28, shadowRadius: 110 },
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
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(255,255,255,0.15)',
    ...Platform.select({
      ios: { shadowOpacity: 0.20, shadowRadius: 70 },
      default: {},
    }),
  },
  glowMidRight: {
    position: 'absolute',
    top: '55%',
    right: -40,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.18)',
    ...Platform.select({
      ios: { shadowColor: '#FFFFFF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.22, shadowRadius: 60 },
      default: {},
    }),
  },
  glowBottomLeft: {
    position: 'absolute',
    bottom: '15%',
    left: -30,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.12)',
    ...Platform.select({
      ios: { shadowColor: '#FFFFFF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.15, shadowRadius: 50 },
      default: {},
    }),
  },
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

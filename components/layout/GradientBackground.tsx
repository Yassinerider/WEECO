import React, { ReactNode } from 'react';
import { StyleSheet, View, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';

interface GradientBackgroundProps {
  children: ReactNode;
}

export function GradientBackground({ children }: GradientBackgroundProps) {
  const { isDark } = useTheme();

  const gradientColors: [string, string, string, string] = isDark
    ? ['#0D1117', '#0F1319', '#10141C', '#0D1117']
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
            {/* Soft frosted glow spots */}
            <View style={styles.glowTopLeft} />
            <View style={styles.glowBottomRight} />
            <View style={styles.glowCenter} />
            {/* Sparkle dots scattered */}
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
  root: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  glowTopLeft: {
    position: 'absolute',
    top: -50,
    left: -50,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255,255,255,0.22)',
    ...Platform.select({
      ios: {
        shadowColor: '#FFFFFF',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.25,
        shadowRadius: 70,
      },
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
      ios: {
        shadowColor: '#FFFFFF',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.18,
        shadowRadius: 90,
      },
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
      ios: {
        shadowColor: '#FFFFFF',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.12,
        shadowRadius: 50,
      },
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

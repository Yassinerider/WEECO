import React, { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';

interface GradientBackgroundProps {
  children: ReactNode;
}

export function GradientBackground({ children }: GradientBackgroundProps) {
  const { isDark, isGlass } = useTheme();

  // Glass mode: subtle glow spots behind content
  if (isGlass) {
    const bgColors: [string, string, string] = isDark
      ? ['#121212', '#0E0E0E', '#0A0A0A']
      : ['#E8EBF0', '#DEE1E6', '#D4D7DC'];

    return (
      <View style={styles.container}>
        <LinearGradient colors={bgColors} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
        {/* Subtle glow spots */}
        <View style={[styles.glow, {
          top: '8%', left: '10%',
          backgroundColor: isDark ? 'rgba(134,197,64,0.06)' : 'rgba(134,197,64,0.08)',
          width: 180, height: 180, borderRadius: 90,
        }]} />
        <View style={[styles.glow, {
          top: '40%', right: '5%',
          backgroundColor: isDark ? 'rgba(59,130,246,0.05)' : 'rgba(59,130,246,0.06)',
          width: 140, height: 140, borderRadius: 70,
        }]} />
        {children}
      </View>
    );
  }

  // Neumorphic: metallic silver / charcoal gradient
  const bgColors: [string, string, string] = isDark
    ? ['#2B2D30', '#1C1E20', '#131416']
    : ['#E4E6E9', '#D8DBDF', '#CDD1D6'];

  return (
    <View style={styles.container}>
      <LinearGradient colors={bgColors} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  glow: { position: 'absolute', opacity: 1 },
});

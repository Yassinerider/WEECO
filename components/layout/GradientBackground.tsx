import React, { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';

interface GradientBackgroundProps {
  children: ReactNode;
}

export function GradientBackground({ children }: GradientBackgroundProps) {
  const { isDark } = useTheme();

  // Light mode: Premium metallic grey gradient (135deg diagonal)
  // Dark mode: Very dark charcoal
  const gradientColors: [string, string, string, string] = isDark
    ? ['#1a1a1a', '#1e1e1e', '#1a1a1a', '#161616']
    : ['#e0e0e0', '#fcfcfc', '#b0b0b0', '#8a8a8a'];

  return (
    <LinearGradient
      colors={gradientColors}
      locations={[0, 0.25, 0.5, 1]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradient}
    >
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
});

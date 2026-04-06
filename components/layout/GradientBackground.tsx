import React, { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';

interface GradientBackgroundProps {
  children: ReactNode;
}

export function GradientBackground({ children }: GradientBackgroundProps) {
  const { isDark } = useTheme();

  // Light mode: smooth 3D-like gradient from lighter grey top to darker grey bottom
  // Dark mode: subtle charcoal gradient
  const gradientColors: [string, string, string] = isDark
    ? ['#151917', '#121514', '#0E110F']
    : ['#F2F4F3', '#E0E3E1', '#C8CEC9'];

  return (
    <LinearGradient
      colors={gradientColors}
      locations={[0, 0.5, 1]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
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

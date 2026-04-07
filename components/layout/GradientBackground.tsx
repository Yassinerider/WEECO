import React, { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';

interface GradientBackgroundProps {
  children: ReactNode;
}

export function GradientBackground({ children }: GradientBackgroundProps) {
  const { isDark } = useTheme();

  // Light: Frosty grey-blue (from reference photo — soft icy tint)
  // Dark: Deep space charcoal with subtle blue-black tint
  const gradientColors: [string, string, string, string] = isDark
    ? ['#0D1117', '#0F1319', '#10141C', '#0D1117']
    : ['#DDE3E9', '#D6DCE3', '#CED5DD', '#C8CFD8'];

  return (
    <LinearGradient
      colors={gradientColors}
      start={{ x: 0.2, y: 0 }}
      end={{ x: 0.8, y: 1 }}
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

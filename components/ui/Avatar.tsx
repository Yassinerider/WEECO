import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';

interface AvatarProps {
  initial: string;
  color: string;
  size?: number;
  fontSize?: number;
  textColor?: string;
  name?: string;
}

// Professional gradient pairs based on the base color
const GRADIENT_PAIRS: Record<string, [string, string]> = {
  '#2E9D3E': ['#1B7A2F', '#4AAF4E'],
  '#3B82F6': ['#1D4ED8', '#60A5FA'],
  '#F97316': ['#EA580C', '#FB923C'],
  '#8B5CF6': ['#7C3AED', '#A78BFA'],
  '#EC4899': ['#DB2777', '#F472B6'],
  '#14B8A6': ['#0D9488', '#2DD4BF'],
  '#EF4444': ['#DC2626', '#F87171'],
  '#D97706': ['#B45309', '#FBBF24'],
};

function getGradient(color: string): [string, string] {
  if (GRADIENT_PAIRS[color]) return GRADIENT_PAIRS[color];
  // Generate a darker and lighter shade
  return [color + 'DD', color];
}

function getAvatarUrl(name: string, size: number, bgColor: string): string {
  const bg = bgColor.replace('#', '');
  const encoded = encodeURIComponent(name);
  return `https://ui-avatars.com/api/?name=${encoded}&size=${Math.min(size * 2, 256)}&background=${bg}&color=fff&bold=true&format=png&font-size=0.4&rounded=true`;
}

export function Avatar({ initial, color, size = 56, fontSize = 22, textColor = '#FFFFFF', name }: AvatarProps) {
  const gradient = getGradient(color);

  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2 }]}>
      <LinearGradient
        colors={[gradient[0], gradient[1]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradient, { width: size, height: size, borderRadius: size / 2 }]}
      >
        <Text style={[styles.initial, { fontSize, color: textColor }]}>{initial}</Text>
      </LinearGradient>
      {/* Shine effect */}
      <View style={[styles.shine, { width: size * 0.6, height: size * 0.6, top: -size * 0.08, left: -size * 0.05, borderRadius: size * 0.3 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 6 },
      android: { elevation: 4 },
      default: {},
    }),
  },
  gradient: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    fontWeight: '800',
    letterSpacing: 1,
  },
  shine: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.12)',
    transform: [{ rotate: '-30deg' }],
  },
});

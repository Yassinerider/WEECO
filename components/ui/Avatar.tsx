import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface AvatarProps {
  initial: string;
  color: string;
  size?: number;
  fontSize?: number;
  textColor?: string;
}

export function Avatar({ initial, color, size = 56, fontSize = 22, textColor = '#FFFFFF' }: AvatarProps) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
      <Text style={[styles.initial, { fontSize, color: textColor }]}>{initial}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    fontWeight: '700',
  },
});

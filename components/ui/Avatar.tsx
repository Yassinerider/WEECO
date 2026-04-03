import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';

interface AvatarProps {
  initial: string;
  color: string;
  size?: number;
  fontSize?: number;
  textColor?: string;
  name?: string;
}

function getAvatarUrl(name: string, size: number): string {
  const seed = encodeURIComponent(name.toLowerCase().replace(/\s+/g, '-'));
  return `https://api.dicebear.com/9.x/personas/png?seed=${seed}&size=${Math.min(size * 2, 256)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;
}

export function Avatar({ initial, color, size = 56, fontSize = 22, textColor = '#FFFFFF', name }: AvatarProps) {
  const avatarUrl = name ? getAvatarUrl(name, size) : null;

  if (avatarUrl) {
    return (
      <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: color + '20', overflow: 'hidden' }]}>
        <Image
          source={{ uri: avatarUrl }}
          style={{ width: size, height: size }}
          contentFit="cover"
          transition={200}
          placeholder={undefined}
        />
      </View>
    );
  }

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

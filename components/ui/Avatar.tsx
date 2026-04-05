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
  photoUrl?: string;
  localAvatar?: any;
}

export function Avatar({ initial, color, size = 56, fontSize = 22, textColor = '#FFFFFF', name, photoUrl, localAvatar }: AvatarProps) {
  // Priority: localAvatar > photoUrl > gradient initials
  if (localAvatar) {
    return (
      <View style={[styles.container, { width: size, height: size, borderRadius: size / 2 }]}>
        <Image
          source={localAvatar}
          style={[styles.photo, { width: size, height: size, borderRadius: size / 2 }]}
          contentFit="cover"
          transition={200}
        />
        <View style={[styles.photoRing, { width: size, height: size, borderRadius: size / 2 }]} />
      </View>
    );
  }

  if (photoUrl) {
    return (
      <View style={[styles.container, { width: size, height: size, borderRadius: size / 2 }]}>
        <Image
          source={{ uri: photoUrl }}
          style={[styles.photo, { width: size, height: size, borderRadius: size / 2 }]}
          contentFit="cover"
          transition={200}
          placeholder={{ blurhash: 'LKO2:N%2Tw=w]~RBVZRi};RPxuwH' }}
        />
        <View style={[styles.photoRing, { width: size, height: size, borderRadius: size / 2 }]} />
      </View>
    );
  }

  // Fallback to gradient initials
  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2 }]}>
      <LinearGradient
        colors={[color + 'DD', color]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradient, { width: size, height: size, borderRadius: size / 2 }]}
      >
        <Text style={[styles.initial, { fontSize, color: textColor }]}>{initial}</Text>
      </LinearGradient>
      <View style={[styles.shine, { width: size * 0.6, height: size * 0.6, top: -size * 0.08, left: -size * 0.05, borderRadius: size * 0.3 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.18, shadowRadius: 8 },
      android: { elevation: 5 },
      default: {},
    }),
  },
  photo: {
    backgroundColor: '#E5E7EB',
  },
  photoRing: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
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

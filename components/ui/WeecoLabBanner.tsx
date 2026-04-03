import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../../constants/theme';

interface WeecoLabBannerProps {
  compact?: boolean;
}

export function WeecoLabBanner({ compact = false }: WeecoLabBannerProps) {
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <Image source={require('../../assets/images/weeco-logo.jpeg')} style={styles.compactLogo} contentFit="contain" />
        <Text style={styles.compactWeeco}>WEECO</Text>
        <Text style={styles.compactLab}> LAB</Text>
      </View>
    );
  }

  return (
    <LinearGradient
      colors={[theme.primary, theme.primaryDark]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={styles.banner}
    >
      <Image source={require('../../assets/images/weeco-logo.jpeg')} style={styles.logo} contentFit="contain" />
      <Text style={styles.weeco}>WEECO</Text>
      <Text style={styles.lab}> LAB</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 0,
  },
  logo: {
    width: 28,
    height: 28,
    borderRadius: 7,
    marginRight: 8,
  },
  weeco: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
  lab: {
    fontSize: 20,
    fontWeight: '900',
    color: '#A8D843',
    letterSpacing: 2,
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 0,
  },
  compactLogo: {
    width: 32,
    height: 32,
    borderRadius: 8,
    marginRight: 8,
  },
  compactWeeco: {
    fontSize: 20,
    fontWeight: '900',
    color: theme.primary,
    letterSpacing: 1,
  },
  compactLab: {
    fontSize: 20,
    fontWeight: '900',
    color: '#A8D843',
    letterSpacing: 1,
  },
});

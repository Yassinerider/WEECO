import React from 'react';
import { View, StyleSheet } from 'react-native';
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
        <Image
          source={require('../../assets/images/logo-horizontal.png')}
          style={styles.compactLogo}
          contentFit="contain"
          transition={200}
        />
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
      <Image
        source={require('../../assets/images/logo-horizontal.png')}
        style={styles.logo}
        contentFit="contain"
        transition={200}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  logo: {
    width: 160,
    height: 38,
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  compactLogo: {
    width: 140,
    height: 34,
  },
});

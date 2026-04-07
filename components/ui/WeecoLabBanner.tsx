import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useTheme } from '../../contexts/ThemeContext';

interface WeecoLabBannerProps {
  compact?: boolean;
}

export function WeecoLabBanner({ compact = false }: WeecoLabBannerProps) {
  const { isDark } = useTheme();

  if (compact) {
    return (
      <View style={[styles.compactContainer, { backgroundColor: 'transparent' }]}>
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
    <View style={[styles.banner, { backgroundColor: 'transparent' }]}>
      <Image
        source={require('../../assets/images/logo-horizontal.png')}
        style={styles.logo}
        contentFit="contain"
        transition={200}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  logo: {
    width: 165,
    height: 40,
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
  },
  compactLogo: {
    width: 145,
    height: 36,
  },
});

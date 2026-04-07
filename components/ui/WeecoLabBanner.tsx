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
      <View style={[styles.compactContainer, { backgroundColor: isDark ? '#0D1117' : 'transparent' }]}>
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
    <View style={[styles.banner, { backgroundColor: isDark ? '#0D1117' : 'transparent' }]}>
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

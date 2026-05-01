import React from 'react';
import { Pressable, Text, View, StyleSheet, ViewStyle, TextStyle, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

type ButtonVariant = 'primary' | 'secondary' | 'icon';
type ButtonSize = 'small' | 'medium' | 'large';

interface GlossyButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
}

export const GlossyButton: React.FC<GlossyButtonProps> = ({
  variant = 'primary',
  size = 'medium',
  icon,
  children,
  onPress,
  disabled = false,
  style,
  textStyle,
  fullWidth = false,
}) => {
  const isIconOnly = variant === 'icon' || (!children && icon);

  const sizeStyles = {
    small: { paddingVertical: 10, paddingHorizontal: 20, fontSize: 14 },
    medium: { paddingVertical: 14, paddingHorizontal: 28, fontSize: 16 },
    large: { paddingVertical: 18, paddingHorizontal: 36, fontSize: 18 },
  };
  const iconSizes = {
    small: { width: 50, height: 44 },
    medium: { width: 60, height: 52 },
    large: { width: 70, height: 60 },
  };

  const currentSize = sizeStyles[size];
  const currentIconSize = iconSizes[size];

  // Spec §3.1 — updated lime gradient
  const primaryColors: [string, string, string] = ['#B1DD5C', '#86C540', '#5FA01F'];
  const primaryShadow = Platform.select({
    ios: { shadowColor: '#5FA01F', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.55, shadowRadius: 14 },
    android: { elevation: 8 },
    default: {},
  });

  // Spec §3.2 — silver gradient
  const secondaryColors: [string, string, string] = ['#FCFCFD', '#E0E2E5', '#B6BABF'];
  const secondaryShadow = Platform.select({
    ios: { shadowColor: '#5A6470', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.40, shadowRadius: 14 },
    android: { elevation: 6 },
    default: {},
  });

  const gradientColors = variant === 'primary' ? primaryColors : secondaryColors;
  const shadowStyle = variant === 'primary' ? primaryShadow : secondaryShadow;

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        isIconOnly ? currentIconSize : {
          paddingVertical: currentSize.paddingVertical,
          paddingHorizontal: currentSize.paddingHorizontal,
          minWidth: fullWidth ? '100%' as any : 180,
        },
        shadowStyle,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Top highlight gloss */}
      <View
        style={[StyleSheet.absoluteFill, { height: '55%', overflow: 'hidden', borderRadius: 999 }]}
        pointerEvents="none"
      >
        <LinearGradient
          colors={
            variant === 'primary'
              ? ['rgba(255,255,255,0.70)', 'rgba(255,255,255,0.28)', 'rgba(255,255,255,0.05)', 'transparent']
              : ['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.40)', 'rgba(255,255,255,0.10)', 'transparent']
          }
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </View>

      {/* Bottom darkening */}
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: variant === 'primary'
              ? 'rgba(58,107,20,0.35)'
              : 'rgba(110,115,122,0.25)',
            opacity: 0.4,
            top: '60%' as any,
          },
        ]}
        pointerEvents="none"
      />

      <View style={styles.content}>
        {icon ? <View style={styles.icon}>{icon}</View> : null}
        {children ? (
          <Text
            style={[
              styles.text,
              { fontSize: currentSize.fontSize },
              variant === 'secondary' && styles.textSecondary,
              textStyle,
            ]}
          >
            {children}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 999,
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.55)',
    borderBottomColor: 'rgba(0,0,0,0.05)',
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    zIndex: 1,
  },
  icon: { zIndex: 1 },
  text: {
    fontWeight: '700',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.25)',
    textShadowOffset: { width: 0, height: -1 },
    textShadowRadius: 0,
    zIndex: 1,
  },
  textSecondary: {
    color: '#2A2C2F',
    textShadowColor: 'rgba(255,255,255,0.7)',
    textShadowOffset: { width: 0, height: 1 },
  },
  pressed: {
    transform: [{ translateY: 1 }],
    opacity: 0.95,
  },
  disabled: {
    opacity: 0.35,
  },
});

import { Platform } from 'react-native';

export const theme = {
  // Primary - WEECO LAB Green (from logo gradient)
  primary: '#2E9D3E',
  primaryLight: '#6BBF3A',
  primaryDark: '#1B7A2F',
  primaryExtraDark: '#14602A',
  primaryLime: '#A8D843',

  // Gradient colors from logo
  gradientStart: '#2E9D3E',
  gradientMid: '#4AAF4E',
  gradientEnd: '#A8D843',

  // Dark accent gradient (for headers/banners)
  darkGradientStart: '#1B7A2F',
  darkGradientMid: '#2E9D3E',
  darkGradientEnd: '#A8D843',

  // Accent - warm orange from logo palette
  accent: '#F97316',
  accentLight: '#FB923C',
  accentDark: '#EA580C',

  // Secondary - vibrant blue
  secondary: '#3B82F6',
  secondaryLight: '#60A5FA',
  secondaryDark: '#1D4ED8',

  // Status
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',

  // Backgrounds - gray gradient (lighter to darker)
  background: '#E8EBE9',
  backgroundSecondary: '#DEE2DF',
  backgroundTertiary: '#D0D5D1',
  surface: '#FFFFFF',
  surfaceElevated: '#F8FAF8',
  surfaceTinted: '#F0F5F1',

  // Text
  textPrimary: '#1A1F1B',
  textSecondary: '#5A6B5E',
  textTertiary: '#8A9A8E',
  textInverse: '#FFFFFF',

  // Borders
  border: '#C8D0CA',
  borderLight: '#DDE3DE',

  // Special
  heartRed: '#EF4444',
  starBlue: '#3B82F6',
  passGray: '#9CA3AF',
  gold: '#F59E0B',

  // Subscription Tier Colors
  tierSilver: '#94A3B8',
  tierSilverBg: '#F1F5F9',
  tierGold: '#D97706',
  tierGoldBg: '#FFFBEB',
  tierDiamond: '#7C3AED',
  tierDiamondBg: '#F5F3FF',

  // Vibrant palette for cards & accents
  vibrant: {
    green: '#2E9D3E',
    lime: '#A8D843',
    orange: '#F97316',
    blue: '#3B82F6',
    purple: '#8B5CF6',
    pink: '#EC4899',
    teal: '#14B8A6',
    yellow: '#FBBF24',
  },

  // Card backgrounds
  card: {
    bg: '#FFFFFF',
    bgElevated: '#F8FAF8',
    bgHighlight: '#F0F7F1',
  },

  // Shadows
  shadows: {
    card: Platform.select({
      ios: { shadowColor: '#1A3320', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
      android: { elevation: 3 },
      default: { shadowColor: '#1A3320', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
    }),
    cardElevated: Platform.select({
      ios: { shadowColor: '#1A3320', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 16 },
      android: { elevation: 6 },
      default: { shadowColor: '#1A3320', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 16 },
    }),
    modal: Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 24 },
      android: { elevation: 16 },
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 24 },
    }),
  },

  // Border Radius
  radius: {
    small: 8,
    medium: 12,
    large: 16,
    xl: 20,
    xxl: 24,
    full: 9999,
  },

  // Spacing
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },

  // Typography
  typography: {
    heroValue: { fontSize: 48, fontWeight: '700' as const },
    heroLabel: { fontSize: 11, fontWeight: '600' as const, textTransform: 'uppercase' as const, letterSpacing: 1 },
    h1: { fontSize: 28, fontWeight: '700' as const },
    h2: { fontSize: 24, fontWeight: '700' as const },
    h3: { fontSize: 20, fontWeight: '600' as const },
    h4: { fontSize: 18, fontWeight: '600' as const },
    body: { fontSize: 15, fontWeight: '400' as const },
    bodyBold: { fontSize: 15, fontWeight: '600' as const },
    caption: { fontSize: 13, fontWeight: '400' as const },
    captionBold: { fontSize: 13, fontWeight: '600' as const },
    small: { fontSize: 11, fontWeight: '500' as const },
    tag: { fontSize: 12, fontWeight: '600' as const },
    price: { fontSize: 20, fontWeight: '700' as const },
    stat: { fontSize: 32, fontWeight: '700' as const },
  },
} as const;

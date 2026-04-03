import { Platform } from 'react-native';

export const theme = {
  // Primary - WEECO LAB Green (from logo gradient)
  primary: '#2E9D3E',
  primaryLight: '#6BBF3A',
  primaryDark: '#1B7A2F',
  primaryExtraDark: '#14602A',
  primaryLime: '#A8D843',

  // Gradient colors from logo
  gradientStart: '#0D1B0F',
  gradientMid: '#1B7A2F',
  gradientEnd: '#A8D843',

  // Dark accent gradient (black to green)
  darkGradientStart: '#0A0F0B',
  darkGradientMid: '#142A18',
  darkGradientEnd: '#1B7A2F',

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

  // Backgrounds - dark-tinted green
  background: '#0D1B0F',
  backgroundSecondary: '#111F14',
  backgroundTertiary: '#1A3320',
  surface: '#162B19',
  surfaceElevated: '#1D3521',
  surfaceTinted: '#1A3320',

  // Text
  textPrimary: '#E8F5EA',
  textSecondary: '#8BB894',
  textTertiary: '#5A7A5E',
  textInverse: '#0D1B0F',

  // Borders
  border: '#243D28',
  borderLight: '#1D3221',

  // Special
  heartRed: '#EF4444',
  starBlue: '#3B82F6',
  passGray: '#6B7280',
  gold: '#F59E0B',

  // Subscription Tier Colors
  tierSilver: '#94A3B8',
  tierSilverBg: '#1E293B',
  tierGold: '#D97706',
  tierGoldBg: '#422006',
  tierDiamond: '#7C3AED',
  tierDiamondBg: '#2E1065',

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

  // Card backgrounds (lighter surfaces for contrast)
  card: {
    bg: '#1A3320',
    bgElevated: '#1D3821',
    bgHighlight: '#213E26',
  },

  // Shadows
  shadows: {
    card: Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 8 },
      android: { elevation: 4 },
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 8 },
    }),
    cardElevated: Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 16 },
      android: { elevation: 8 },
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 16 },
    }),
    modal: Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.5, shadowRadius: 24 },
      android: { elevation: 16 },
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.5, shadowRadius: 24 },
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

import { Platform } from 'react-native';

export const theme = {
  // Primary - WEECO Green (from logo gradient)
  primary: '#2E9D3E',
  primaryLight: '#6BBF3A',
  primaryDark: '#1B7A2F',
  primaryExtraDark: '#14602A',
  primaryLime: '#A8D843',

  // Accent
  accent: '#3B82F6',
  accentLight: '#60A5FA',
  accentDark: '#1D4ED8',

  // Status
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',

  // Backgrounds
  background: '#FFFFFF',
  backgroundSecondary: '#F7FAF7',
  backgroundTertiary: '#EDFBF0',
  surface: '#FFFFFF',
  surfaceElevated: '#FAFFFE',

  // Text
  textPrimary: '#111827',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
  textInverse: '#FFFFFF',

  // Borders
  border: '#E5E7EB',
  borderLight: '#F3F4F6',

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

  // Shadows
  shadows: {
    card: Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
      android: { elevation: 3 },
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
    }),
    cardElevated: Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 16 },
      android: { elevation: 6 },
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 16 },
    }),
    modal: Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 24 },
      android: { elevation: 12 },
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 24 },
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

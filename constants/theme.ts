import { Platform } from 'react-native';

// ── WEECO LAB Design System v2 — Metallic Silver / Charcoal ──

export const Colors = {
  // Brand greens
  green900: '#3A6B14',
  green700: '#5FA01F',
  green500: '#86C540',
  green400: '#9BD552',
  green300: '#B6E070',
  green100: '#E2F3C2',

  // Metallic silvers (light)
  silver50:  '#F6F7F8',
  silver100: '#ECEDEF',
  silver200: '#DDE0E3',
  silver300: '#C8CCD1',
  silver400: '#A9AEB4',
  silver500: '#8A8F95',
  silver600: '#65696E',

  // Charcoals (dark)
  charcoal50:  '#3A3C40',
  charcoal100: '#2C2E31',
  charcoal200: '#232528',
  charcoal300: '#1C1E20',
  charcoal400: '#161719',
  charcoal500: '#0E0F10',

  ink:    '#1A1C1E',
  ink2:   '#4B4F55',
  paper:  '#E9EAED',
};

export const Radius = {
  card:  28,
  pill:  999,
  input: 14,
  tile:  18,
};

export const Space = {
  xs: 4, sm: 8, md: 12, lg: 18, xl: 24, '2xl': 32, '3xl': 48,
};

export const Type = {
  hero:    { fontSize: 48, fontWeight: '800' as const, letterSpacing: -1.2 },
  h1:      { fontSize: 32, fontWeight: '800' as const, letterSpacing: -0.8 },
  h2:      { fontSize: 24, fontWeight: '700' as const, letterSpacing: -0.4 },
  h3:      { fontSize: 18, fontWeight: '600' as const },
  body:    { fontSize: 15, fontWeight: '400' as const },
  caption: { fontSize: 13, fontWeight: '400' as const },
  eyebrow: { fontSize: 11, fontWeight: '500' as const, letterSpacing: 1.8, textTransform: 'uppercase' as const },
};

// Legacy compat — referenced across many screens
export const theme = {
  primary: '#86C540',
  primaryLight: '#9BD552',
  primaryDark: '#5FA01F',
  primaryExtraDark: '#3A6B14',
  primaryLime: '#B1DD5C',

  gradientStart: '#5FA01F',
  gradientMid: '#86C540',
  gradientEnd: '#B1DD5C',

  darkGradientStart: '#3A6B14',
  darkGradientMid: '#5FA01F',
  darkGradientEnd: '#86C540',

  accent: '#F97316',
  accentLight: '#FB923C',
  accentDark: '#EA580C',

  secondary: '#3B82F6',
  secondaryLight: '#60A5FA',
  secondaryDark: '#1D4ED8',

  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',

  background: Colors.paper,
  backgroundSecondary: Colors.silver200,
  backgroundTertiary: Colors.silver300,
  surface: Colors.silver50,
  surfaceElevated: Colors.silver100,
  surfaceTinted: Colors.silver200,

  textPrimary: Colors.ink,
  textSecondary: Colors.ink2,
  textTertiary: Colors.silver500,
  textInverse: '#FFFFFF',

  border: Colors.silver300,
  borderLight: Colors.silver200,

  heartRed: '#EF4444',
  starBlue: '#3B82F6',
  passGray: '#9CA3AF',
  gold: '#F59E0B',

  tierSilver: '#94A3B8',
  tierSilverBg: '#F1F5F9',
  tierGold: '#D97706',
  tierGoldBg: '#FFFBEB',
  tierDiamond: '#7C3AED',
  tierDiamondBg: '#F5F3FF',

  vibrant: {
    green: '#86C540',
    lime: '#B1DD5C',
    orange: '#F97316',
    blue: '#3B82F6',
    purple: '#8B5CF6',
    pink: '#EC4899',
    teal: '#14B8A6',
    yellow: '#FBBF24',
  },

  card: {
    bg: Colors.silver100,
    bgElevated: Colors.silver50,
    bgHighlight: Colors.silver200,
  },

  shadows: {
    card: Platform.select({
      ios: { shadowColor: '#5F6976', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.18, shadowRadius: 14 },
      android: { elevation: 5 },
      default: { shadowColor: '#5F6976', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.18, shadowRadius: 14 },
    }),
    cardElevated: Platform.select({
      ios: { shadowColor: '#5F6976', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.25, shadowRadius: 22 },
      android: { elevation: 8 },
      default: { shadowColor: '#5F6976', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.25, shadowRadius: 22 },
    }),
    modal: Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 24 },
      android: { elevation: 16 },
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 24 },
    }),
  },

  radius: Radius,

  spacing: Space,

  typography: {
    ...Type,
    heroValue: Type.hero,
    heroLabel: Type.eyebrow,
    h4: { fontSize: 18, fontWeight: '600' as const },
    bodyBold: { fontSize: 15, fontWeight: '600' as const },
    captionBold: { fontSize: 13, fontWeight: '600' as const },
    small: { fontSize: 11, fontWeight: '500' as const },
    tag: { fontSize: 12, fontWeight: '600' as const },
    price: { fontSize: 20, fontWeight: '700' as const },
    stat: { fontSize: 32, fontWeight: '700' as const },
  },

  // Button gradient stops
  buttonGradients: {
    primary: ['#B1DD5C', '#86C540', '#5FA01F'] as [string, string, string],
    secondary: ['#FCFCFD', '#E0E2E5', '#B6BABF'] as [string, string, string],
    secondaryDark: ['#5A5D62', '#3A3C40', '#232528'] as [string, string, string],
  },
} as const;

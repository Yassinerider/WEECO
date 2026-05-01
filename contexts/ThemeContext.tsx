import React, { createContext, useContext, useState, useCallback, ReactNode, useMemo, useEffect } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../constants/theme';

export type ThemeMode = 'light' | 'dark';
export type VisualStyle = 'neumorphic' | 'glass';

const THEME_STORAGE_KEY = '@weeco_theme_mode';
const STYLE_STORAGE_KEY = '@weeco_visual_style';

// ── Light Neumorphic — Metallic Silver ──
const lightColors = {
  background: '#D8DBDF',
  backgroundSecondary: '#D0D3D7',
  backgroundTertiary: '#C4C8CD',
  surface: '#E4E6E9',
  surfaceElevated: '#ECEDEF',
  surfaceTinted: '#DDE0E3',
  textPrimary: Colors.ink,
  textSecondary: Colors.ink2,
  textTertiary: Colors.silver500,
  textInverse: '#FFFFFF',
  border: Colors.silver300,
  borderLight: Colors.silver200,
  card: '#E4E6E9',
  cardElevated: '#ECEDEF',
  tabBar: '#D0D3D7',
  tabBarBorder: Colors.silver300,
  inputBg: '#DDE0E3',
  inputBorder: 'rgba(120,128,138,0.35)',
  neuShadowDark: '#A0A4AA',
  neuShadowLight: '#FFFFFF',
  neuHighlight: 'rgba(255,255,255,0.85)',
};

// ── Light Glass — same silver base with transparency ──
const glassLightColors = {
  ...lightColors,
  surface: 'rgba(228,230,233,0.62)',
  surfaceElevated: 'rgba(236,237,239,0.72)',
  surfaceTinted: 'rgba(221,224,227,0.48)',
  card: 'rgba(228,230,233,0.58)',
  cardElevated: 'rgba(236,237,239,0.68)',
  tabBar: 'rgba(208,211,215,0.72)',
  inputBg: 'rgba(221,224,227,0.55)',
  inputBorder: 'rgba(120,128,138,0.25)',
  neuHighlight: 'rgba(255,255,255,0.90)',
};

// ── Dark Neumorphic — Charcoal ──
const darkColors = {
  background: '#1C1E20',
  backgroundSecondary: '#191B1D',
  backgroundTertiary: '#161719',
  surface: '#2C2E31',
  surfaceElevated: '#3A3C40',
  surfaceTinted: '#232528',
  textPrimary: '#E7E9EB',
  textSecondary: '#9A9FA5',
  textTertiary: '#65696E',
  textInverse: '#0E0F10',
  border: '#3A3C40',
  borderLight: '#2C2E31',
  card: '#2C2E31',
  cardElevated: '#3A3C40',
  tabBar: '#1C1E20',
  tabBarBorder: '#2C2E31',
  inputBg: '#232528',
  inputBorder: 'rgba(0,0,0,0.50)',
  neuShadowDark: '#000000',
  neuShadowLight: '#3A3C40',
  neuHighlight: 'rgba(255,255,255,0.06)',
};

// ── Dark Glass — charcoal with transparency ──
const glassDarkColors = {
  ...darkColors,
  surface: 'rgba(44,46,49,0.65)',
  surfaceElevated: 'rgba(58,60,64,0.72)',
  surfaceTinted: 'rgba(35,37,40,0.50)',
  card: 'rgba(44,46,49,0.60)',
  cardElevated: 'rgba(58,60,64,0.68)',
  tabBar: 'rgba(28,30,32,0.82)',
  inputBg: 'rgba(35,37,40,0.65)',
  inputBorder: 'rgba(255,255,255,0.08)',
  border: 'rgba(255,255,255,0.08)',
  borderLight: 'rgba(255,255,255,0.05)',
  neuShadowDark: '#000000',
  neuShadowLight: '#2C2E31',
  neuHighlight: 'rgba(255,255,255,0.04)',
};

export type ThemeColors = typeof lightColors;

interface ThemeContextType {
  mode: ThemeMode;
  colors: ThemeColors;
  isDark: boolean;
  isGlass: boolean;
  isDarkGlass: boolean;
  isLightGlass: boolean;
  visualStyle: VisualStyle;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  toggleVisualStyle: () => void;
  setVisualStyle: (style: VisualStyle) => void;
  shadows: {
    card: any;
    cardElevated: any;
    modal: any;
    neumorphic: any;
    neumorphicInset: any;
  };
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('light');
  const [visualStyle, setVisualStyleState] = useState<VisualStyle>('neumorphic');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(THEME_STORAGE_KEY),
      AsyncStorage.getItem(STYLE_STORAGE_KEY),
    ]).then(([savedMode, savedStyle]) => {
      if (savedMode === 'dark' || savedMode === 'light') setMode(savedMode);
      if (savedStyle === 'neumorphic' || savedStyle === 'glass') setVisualStyleState(savedStyle);
      setLoaded(true);
    }).catch(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem(THEME_STORAGE_KEY, mode).catch(() => {});
      AsyncStorage.setItem(STYLE_STORAGE_KEY, visualStyle).catch(() => {});
    }
  }, [mode, visualStyle, loaded]);

  const isDark = mode === 'dark';
  const isGlass = visualStyle === 'glass';
  const isDarkGlass = isDark && isGlass;
  const isLightGlass = !isDark && isGlass;

  const colors = useMemo(() => {
    if (isDarkGlass) return glassDarkColors;
    if (isDark) return darkColors;
    if (isGlass) return glassLightColors;
    return lightColors;
  }, [isDark, isGlass, isDarkGlass]);

  const shadows = useMemo(() => ({
    card: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#5F6976',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: isDark ? 0.55 : 0.25,
        shadowRadius: 22,
      },
      android: { elevation: isDark ? 14 : 8 },
      default: {
        shadowColor: isDark ? '#000' : '#5F6976',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: isDark ? 0.55 : 0.25,
        shadowRadius: 22,
      },
    }),
    cardElevated: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#5F6976',
        shadowOffset: { width: 0, height: 16 },
        shadowOpacity: isDark ? 0.65 : 0.30,
        shadowRadius: 28,
      },
      android: { elevation: isDark ? 18 : 12 },
      default: {
        shadowColor: isDark ? '#000' : '#5F6976',
        shadowOffset: { width: 0, height: 16 },
        shadowOpacity: isDark ? 0.65 : 0.30,
        shadowRadius: 28,
      },
    }),
    modal: Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: isDark ? 0.75 : 0.4,
        shadowRadius: 32,
      },
      android: { elevation: 26 },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: isDark ? 0.75 : 0.4,
        shadowRadius: 32,
      },
    }),
    neumorphic: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#5F6976',
        shadowOffset: { width: 3, height: 5 },
        shadowOpacity: isDark ? 0.5 : 0.25,
        shadowRadius: 10,
      },
      android: { elevation: isDark ? 10 : 6 },
      default: {
        shadowColor: isDark ? '#000' : '#5F6976',
        shadowOffset: { width: 3, height: 5 },
        shadowOpacity: isDark ? 0.5 : 0.25,
        shadowRadius: 10,
      },
    }),
    neumorphicInset: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#5F6976',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: isDark ? 0.35 : 0.12,
        shadowRadius: 6,
      },
      android: { elevation: 2 },
      default: {
        shadowColor: isDark ? '#000' : '#5F6976',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: isDark ? 0.35 : 0.12,
        shadowRadius: 6,
      },
    }),
  }), [isDark]);

  const toggleTheme = useCallback(() => setMode(p => p === 'light' ? 'dark' : 'light'), []);
  const setThemeMode = useCallback((m: ThemeMode) => setMode(m), []);
  const toggleVisualStyle = useCallback(() => setVisualStyleState(p => p === 'neumorphic' ? 'glass' : 'neumorphic'), []);
  const setVisualStyle = useCallback((s: VisualStyle) => setVisualStyleState(s), []);

  const value = useMemo(() => ({
    mode, colors, isDark, isGlass, isDarkGlass, isLightGlass, visualStyle,
    toggleTheme, setThemeMode, toggleVisualStyle, setVisualStyle, shadows,
  }), [mode, colors, isDark, isGlass, isDarkGlass, isLightGlass, visualStyle,
    toggleTheme, setThemeMode, toggleVisualStyle, setVisualStyle, shadows]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
}

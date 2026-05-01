import React, { createContext, useContext, useState, useCallback, ReactNode, useMemo, useEffect } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../constants/theme';

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = '@weeco_theme_mode';

// ── Light — Brilliant Silver ──
const lightColors = {
  background: '#DEE1E5',
  backgroundSecondary: '#D6D9DD',
  backgroundTertiary: '#CDD1D6',
  surface: '#EBEDF0',
  surfaceElevated: '#F2F3F5',
  surfaceTinted: '#E3E5E8',
  textPrimary: Colors.ink,
  textSecondary: Colors.ink2,
  textTertiary: Colors.silver500,
  textInverse: '#FFFFFF',
  border: Colors.silver300,
  borderLight: Colors.silver200,
  card: '#EBEDF0',
  cardElevated: '#F2F3F5',
  tabBar: '#E0E3E7',
  tabBarBorder: Colors.silver300,
  inputBg: '#E3E5E8',
  inputBorder: 'rgba(120,128,138,0.30)',
  neuShadowDark: '#A0A4AA',
  neuShadowLight: '#FFFFFF',
  neuHighlight: 'rgba(255,255,255,0.90)',
};

// ── Dark — Charcoal ──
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

export type ThemeColors = typeof lightColors;

interface ThemeContextType {
  mode: ThemeMode;
  colors: ThemeColors;
  isDark: boolean;
  /** @deprecated kept for backward compat — always false */
  isGlass: boolean;
  /** @deprecated kept for backward compat — always false */
  isDarkGlass: boolean;
  /** @deprecated kept for backward compat — always false */
  isLightGlass: boolean;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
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
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY).then((savedMode) => {
      if (savedMode === 'dark' || savedMode === 'light') setMode(savedMode);
      setLoaded(true);
    }).catch(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(THEME_STORAGE_KEY, mode).catch(() => {});
  }, [mode, loaded]);

  const isDark = mode === 'dark';

  const colors = useMemo(() => isDark ? darkColors : lightColors, [isDark]);

  const shadows = useMemo(() => ({
    card: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#6B7580',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: isDark ? 0.50 : 0.22,
        shadowRadius: 20,
      },
      android: { elevation: isDark ? 12 : 7 },
      default: {
        shadowColor: isDark ? '#000' : '#6B7580',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: isDark ? 0.50 : 0.22,
        shadowRadius: 20,
      },
    }),
    cardElevated: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#5F6976',
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: isDark ? 0.60 : 0.28,
        shadowRadius: 26,
      },
      android: { elevation: isDark ? 16 : 10 },
      default: {
        shadowColor: isDark ? '#000' : '#5F6976',
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: isDark ? 0.60 : 0.28,
        shadowRadius: 26,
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
        shadowColor: isDark ? '#000' : '#6B7580',
        shadowOffset: { width: 3, height: 5 },
        shadowOpacity: isDark ? 0.5 : 0.22,
        shadowRadius: 10,
      },
      android: { elevation: isDark ? 10 : 6 },
      default: {
        shadowColor: isDark ? '#000' : '#6B7580',
        shadowOffset: { width: 3, height: 5 },
        shadowOpacity: isDark ? 0.5 : 0.22,
        shadowRadius: 10,
      },
    }),
    neumorphicInset: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#6B7580',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: isDark ? 0.35 : 0.12,
        shadowRadius: 6,
      },
      android: { elevation: 2 },
      default: {
        shadowColor: isDark ? '#000' : '#6B7580',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: isDark ? 0.35 : 0.12,
        shadowRadius: 6,
      },
    }),
  }), [isDark]);

  const toggleTheme = useCallback(() => setMode(p => p === 'light' ? 'dark' : 'light'), []);
  const setThemeMode = useCallback((m: ThemeMode) => setMode(m), []);

  const value = useMemo(() => ({
    mode, colors, isDark,
    isGlass: false as const,
    isDarkGlass: false as const,
    isLightGlass: false as const,
    toggleTheme, setThemeMode, shadows,
  }), [mode, colors, isDark, toggleTheme, setThemeMode, shadows]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
}

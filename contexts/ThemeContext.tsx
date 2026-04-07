import React, { createContext, useContext, useState, useCallback, ReactNode, useMemo, useEffect } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = '@weeco_theme_mode';

// Light theme - Exact frosted glass neumorphic from reference
const lightColors = {
  background: '#DDE3EA',
  backgroundSecondary: '#D8DEE6',
  backgroundTertiary: '#D0D8E2',
  surface: '#EAEFF5',
  surfaceElevated: '#F0F4F8',
  surfaceTinted: '#E2E8F0',
  textPrimary: '#1A2332',
  textSecondary: '#5A6A7E',
  textTertiary: '#8896A8',
  textInverse: '#FFFFFF',
  border: '#C8D2DE',
  borderLight: '#D8E0EA',
  card: '#EDF1F7',
  cardElevated: '#F2F5FA',
  tabBar: '#D8E0EA',
  tabBarBorder: '#C8D2DE',
  inputBg: '#F0F3F8',
  inputBorder: '#D4DCE6',
  neuShadowDark: '#A8B2C0',
  neuShadowLight: '#FFFFFF',
  neuHighlight: 'rgba(255,255,255,0.8)',
};

// Dark theme - Deep space charcoal
const darkColors = {
  background: '#0D1117',
  backgroundSecondary: '#0F1319',
  backgroundTertiary: '#111620',
  surface: '#161B22',
  surfaceElevated: '#1C2128',
  surfaceTinted: '#1A1F26',
  textPrimary: '#E8ECF0',
  textSecondary: '#8B949E',
  textTertiary: '#585F6A',
  textInverse: '#0D1117',
  border: '#21262D',
  borderLight: '#1C2128',
  card: '#161B22',
  cardElevated: '#1C2128',
  tabBar: '#0D1117',
  tabBarBorder: '#161B22',
  inputBg: '#1A1F26',
  inputBorder: '#21262D',
  neuShadowDark: '#000000',
  neuShadowLight: '#1E2530',
  neuHighlight: 'rgba(255,255,255,0.04)',
};

export type ThemeColors = typeof lightColors;

interface ThemeContextType {
  mode: ThemeMode;
  colors: ThemeColors;
  isDark: boolean;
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
    AsyncStorage.getItem(THEME_STORAGE_KEY).then((saved) => {
      if (saved === 'dark' || saved === 'light') {
        setMode(saved);
      }
      setLoaded(true);
    }).catch(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem(THEME_STORAGE_KEY, mode).catch(() => {});
    }
  }, [mode, loaded]);

  const isDark = mode === 'dark';
  const colors = isDark ? darkColors : lightColors;

  const shadows = useMemo(() => ({
    card: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#9AA4B4',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: isDark ? 0.5 : 0.18,
        shadowRadius: 12,
      },
      android: { elevation: isDark ? 8 : 5 },
      default: {
        shadowColor: isDark ? '#000' : '#9AA4B4',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: isDark ? 0.5 : 0.18,
        shadowRadius: 12,
      },
    }),
    cardElevated: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#8A96A8',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: isDark ? 0.6 : 0.22,
        shadowRadius: 20,
      },
      android: { elevation: isDark ? 14 : 8 },
      default: {
        shadowColor: isDark ? '#000' : '#8A96A8',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: isDark ? 0.6 : 0.22,
        shadowRadius: 20,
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
        shadowColor: isDark ? '#000' : '#A0AAB8',
        shadowOffset: { width: 3, height: 5 },
        shadowOpacity: isDark ? 0.5 : 0.25,
        shadowRadius: 10,
      },
      android: { elevation: isDark ? 10 : 6 },
      default: {
        shadowColor: isDark ? '#000' : '#A0AAB8',
        shadowOffset: { width: 3, height: 5 },
        shadowOpacity: isDark ? 0.5 : 0.25,
        shadowRadius: 10,
      },
    }),
    neumorphicInset: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#A8B0BE',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: isDark ? 0.35 : 0.12,
        shadowRadius: 6,
      },
      android: { elevation: 2 },
      default: {
        shadowColor: isDark ? '#000' : '#A8B0BE',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: isDark ? 0.35 : 0.12,
        shadowRadius: 6,
      },
    }),
  }), [isDark]);

  const toggleTheme = useCallback(() => {
    setMode(prev => prev === 'light' ? 'dark' : 'light');
  }, []);

  const setThemeMode = useCallback((m: ThemeMode) => {
    setMode(m);
  }, []);

  const value = useMemo(() => ({
    mode, colors, isDark, toggleTheme, setThemeMode, shadows,
  }), [mode, colors, isDark, toggleTheme, setThemeMode, shadows]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
}
